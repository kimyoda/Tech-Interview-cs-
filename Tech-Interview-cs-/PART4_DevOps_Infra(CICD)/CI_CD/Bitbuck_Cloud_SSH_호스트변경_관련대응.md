# Bitbucket Cloud SSH 호스트 변경으로 실패한 Jenkins 체크아웃 대응

IDE에서 작업을 한 뒤 변경 파일을 커밋하는 과정에서 오류가 생겨 확인하였더니 Bitbucket Cloud 올리는 과정에 오류가 발생하였다.
처음에는 로컬 커밋까지 실패했다고 생각하였는데, 콘솔을 시간순으로 살펴보니 커밋은 생성됐고, 원격 저장소에 접속하는 `push`와 `fetch`에서 실패하였다. 로컬의 SSH 주소를 바꿔 기존 커밋을 푸시한 뒤에 Jenkins의 `Checkout` 단계에 같은 호스트 변경 영향을 확인

Atlassign은 Bitbucket의 Git SSH 접속 호스트를 `bitbucket.org`에 `ssh.bitbucket.org`로 이전한다고 공지. Bitbucket 웹 UI는 `https://bitbucket.org`에 접속할 수 있음. 아래 로그와 명령의 저장소명, 브랜치명, 커밋 해시, 파일 경로, 컨테이너명, 자격 증명 ID는 예시다
[Atlassian SSH 호스트 변경 공지](https://community.atlassian.com/forums/discussion/3234032/upcoming-change-to-bitbucket-cloud-ssh-access-move-from-bitbucket-org-to-ssh-bitbucket-org)

## 1. IDE 로그에서 실패한 Git 명령 확인

IDE Git 콘솔에 파일 두 개를 스테이징한 뒤 커밋을 생성한 기록이 있었다. 그 직후 실행한 `push`, `fetch`, `push` 재시도에 기존 SSH 호스트에 대한 안내가 나왔다

```text
10:12:01 [example-repo] git add --ignore-errors -A -f -- app/Http/Controllers/ReportExportController.php resources/views/report-export/index.blade.php
10:12:02 [example-repo] git commit -F /tmp/example-commit-msg.txt --
[example-develop 7b4e2c1] [Refactor] 데이터 내보내기 화면에 조회 ID 추가
 2 files changed, 9 insertions(+), 2 deletions(-)

10:12:10 [example-repo] git push --progress --porcelain origin refs/heads/example-develop:example-develop
We have moved our SSH host to ssh.bitbucket.org.
fatal: Could not read from remote repository.

10:12:20 [example-repo] git fetch origin --recurse-submodules=no --progress --prune
We have moved our SSH host to ssh.bitbucket.org.
fatal: Could not read from remote repository.

10:12:30 [example-repo] git push --progress --porcelain origin refs/heads/example-develop:example-develop
We have moved our SSH host to ssh.bitbucket.org.
fatal: Could not read from remote repository.
```

`[example-develop 7b4e2c1]`은 로컬 커밋이 생성됐다는 기록. IDE 변경 목록이 비어 있던 이유도 두 파일의 변경이 이미 커밋에 포함됐기 때문. `git status -sb`로 작업 트리가 깨끗하고 로컬 브랜치가 마지막으로 확인한 `origin/example-develop`보다 한 커밋 앞선 상태임을 확인

```text
$ git status -sb
## example-develop...origin/example-develop [ahead 1]
```

### `origin` 주소를 바꾸고 기존 커밋 푸시

`git remote -v`로 확인한 `origin`은 `git@bitbucket.org:example-workspace/example-repo.git`이었다. SSH 호스트를 `ssh.bitbucket.org`로 바꾼 뒤 원격 조회를 다시 시도.

```bash
git remote -v
git remote set-url origin git@ssh.bitbucket.org:example-workspace/example-repo.git
git fetch origin
git push origin example-develop
```

새 호스트에 처음 연결했을 때 OpenSSH가 서버 키를 신뢰할 지 묻는다. 화면에 표시된 ED25519 지문을 Atlassian 공식 문서 `ssh.bitbucket.org` 지문과 대조한 뒤 승인했다. `fetch`가 성공한 뒤 로컬에 있던 커밋 `7b4e2c1`을 `example-develop` 브랜치로 푸시했다.
[Atlassian 공식 SSH 호스트 키](https://support.atlassian.com/bitbucket-cloud/docs/configure-ssh-and-two-step-verification/#ssh-host-keys)

## 2. Jenkins와 배포 서버의 Git 주소 변경

로컬 푸시가 성공한 뒤에도 Jenkins 콘솔에 기존 SSH 주소가 찍혔다

```text
Fetching upstream changes from git@bitbucket.org:example-workspace/example-repo.git
```

Jenkins의 `git` 단계는 파이프라인에 지정한 URL을 사용. 콘솔 로그에서도 해당 URL로 작업 디렉터리의 `remote.origin.url`을 설정하는 것을 확인했다. 이 파이프라인에서 세 곳의 Git 접속 주소를 수정했다
[Jenkins Git Pipeline 단계](https://www.jenkins.io/doc/pipeline/steps/git/)

| 실행 위치 | 명령                            | 수정                                    |
| --------- | ------------------------------- | --------------------------------------- |
| Jenkins   | 메인 저장소 체크아웃            | `git` 단계의 `url`                      |
| Jenkins   | 체크아웃 직후 서브모듈 갱신     | `sh`의 `git submodule update`           |
| 배포 서버 | 소스 압축 해제 후 서브모듈 갱신 | `Deploy and Build`의 원격 `execCommand` |

메인 저장소에 새 URL을 직접 지정. `.gitmodules`에 기존 SSH 주소가 남아 있는 서브 모듈에 `git -c`와 `url.<base>.instaedOf`를 사용했다. `git@bitbucket.org:`로 시작하는 주소는 해당 명령을 실행할 때 `git@ssh.bitbucket.org:`로 치환된다
[Git URL 치환 설정](https://git-scm.com/docs/git-config#Documentation/git-config.txt-urlbaseinsteadOf)

```groovy
stage('Checkout') {
  steps {
    git credentialsId: 'demo-scm-ssh',
    url: 'git@ssh.bitbucket.org:example-workspace/example-repo.git',
    branch: 'example-develop'

    sh 'git -c "url.git@ssh.bitbucket.org:insteadOf=git@bitbueckt.org:" submodule update --inint --recursive'
  }
}
```

`credentialsId`는 `git`단계 인증에 사용된다. 별도의 `sh`단계에 비공개 서브모듈에 접속하려면 그 셀에서도 인증 키를 사용할 수 있어야 한다. Jenkins에 저장된 키를 셀에도 제공해야 하는 구성이면, 서브모듈 `sh` 단계를 `sshagent(credentials:['demo-scm-ssh']) {...}`로 감쌀 수 있음.
[Jenkins SSH Agent 플러그인](https://plugins.jenkins.io/ssh-agent/)

배포 서버의 `execCommand`에 실행하는 서브모듈 갱신에도 같은 치환을 적용했다

```bash
git -c 'url.git@ssh.bitbucket.org:insteadOf=git@bitbucket.org:' \ submodule update --init --recursive
```

서브모듈 명령만 수정한 빌드는 기존 주소를 사용하던 메인 체크아웃에서 먼저 실패했다. Jenkins 콘솔의 `Fetching upstream changes from ...` 로그로 해당 빌드가 선택한 메인 저장소 URL을 확인할 수 있었음.

## 3. Jenkins 실행 계정에 SSH 호스트 키 등록

메인 URL을 변경한 뒤 콘솔에 새 호스트가 찍히고, 오류 메시지도 바뀌었음

```text
Fetching upstream changes from git@ssh.bitbucket.org:example-workspace/example-repo.git
No ED25519 host key is known for ssh.bitbucket.org and you have requested strict checking.
Host key verification failed.
```

`using credential demo-scm-ssh`는 Jenkins가 Bitbucket 로그인에 사용할 자격 증명을 선택했다는 로그. `knwon_hosts`는 SSH 접속 대상 서버의 신원을 검증하는 데 쓰인다. Jenkins Git Client가 `Known hosts file` 전략을 사용하는 이 구성에서 체크아웃을 실행하는 계정의 `known_hosts`를 확인해야 했다. 로컬 Mac에 승인한 키는 Mac에 기록돼 있었다.
[Jenkins Git Client의 호스트 키 검증](https://plugins.jenkins.io/git-client/#ssh-host-key-verification)

빌드 로그에 체크아웃 노드가 **built-in 노드**로 표시됐다. Jenkins를 실행하는 Docker 서버에 컨테이너와 Java 프로세스의 실행 계정을 확인했다.

```bash
docker ps --format 'table {{.Names}}\t{{.Image}}'

docker exec example-jenkins ps -eo user,comm | awk '$2 == "java" {print $1}'
```

예시 실행 계정은 `jenkins`다. 서버 공개 키에서 게산한 ED25519 지문을 Atlassian 공식 문서와 대조한 뒤 등록한다. 아래 명령을 실행할 때 `<VERIFIED_ED25519_PUBLIC_KEY>`에 지문을 대조한 공개 키의 Base64 부분을 넣는다.
[Atlassian 공식 SSH 호스트 키](https://support.atlassian.com/bitbucket-cloud/docs/configure-ssh-and-two-step-verification/#ssh-host-keys)

```bash
docker exec -u jenkins example-jenkins sh -c '
    set -e
    umask 077

    key="ssh.bitbucket.org ssh-ed25519 <VERIFIED_ED25519_PUBLIC_KEY>"
    printf "%s\n" "$key" | ssh-keygen -l -f - >/dev/null

    mkdir -p "$HOME/.ssh"
    known_hosts = "$HOME/.ssh/known_hosts"

    if ! grep -Fqx "key" "$known_hosts" 2>/dev/null; then
        printf "\n%s\n" "$key" >> "known_hosts"
    fi

    ssh-keygen -F ssh.bitbucket.org -f "$known_hosts"
```

`ssh-keygen -F` 결과에서 `Host ssh.bitbucket.org found`를 확인. 이 명령으로 확인한 것은 파일에 호스트 키가 등록됐다는 점이다. 컨테이너를 재생성한 뒤에도 해당 파일이 유지돼야 다음 빌드에 등록된 키를 사용할 수 있음. 여러 Jenkins 노드에 체크아웃을 수행하면 각 노드의 실행 계정에 키가 필요하다. 배포 서버가 Bitbucket에 서브모듈을 직접 가져오는 경우에 배포서버의 실행 계정에 `known_hosts`와 Bitbucket 인증 설정을 확인

## 4. 재빌드에서 확인 로그

호스트 키 등록을 확인한 뒤 Jenkins에 **Build Now**로 재빌드를 시작했다. 배포 완료 여부는 콘솔에 다음 순서로 확인할 수 있음

1. `Fetching upstream changes from git@ssh.bitbucket.org:...`가 출력
2. `Checking out Revision ...`에 표시된 커밋 SHA가 배포하려던 커밋과 일치, Jenkins에 서브모듈 갱신이 완료된다.
3. `Deploy and Build` 단계에 원격 서브모듈 갱신과 빌드가 완료된다.
4. 파이프라인의 마지막에 `Finished: SUCCESS`가 출력된다.

호스트 키 등록 확인과 재빌드 시작을 다뤘다. 앞선 실패 과정들을 공유하여 다른 분들이 업무를 할 때 도움이 되길 바란다. 롤백 없이 SSH 접속 설정을 수정하고 다시 빌드하여 배포를 완료하였다.
