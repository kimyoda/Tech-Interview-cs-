# Docker Compose로 운영하는 Jenkins 보안패치와 SSH 배포 복구

2026년 11월 25일자 Jenkins 보안 권고를 계기로 운영 중인 Jenkins 플러그인을 업데이트 했다. 재시작 후에도 Pipeline: Groovy의 취약점 경고가 남았다. 설치된 버전은 Jenkins 코어에 실행할 수 있었으나, 보안 수정판이 요구하는 버전은 더 높았다.

기존 Dockerfile로 Jenkins 이미지를 다시 빌드해 코어를 `2.555.1`에서 `2.580.3`으로 올렸다. 이후 Jenkins는 정상 가동했지만, 기존 배포 잡은 SSH 전송 단계에 `UNSTABLE`로 끝났다. 전역 설정 화면과 컨테이너 시작 로그를 대조해 원인을 찾았고, Publish Over SSH와 의존 플러그인을 함께 업데이트해 기존 설정으로 배포를 복구했다.

본문의 서비스명 `jenkins`, 컨테이너명 `example-ci-jenkins`, SSH 배포 대상명 `example-deploy`와 경로는 모두 예시

## 1. 보안 권고에서 수정 버전 확인

Jenkins 공식 권고에 운영 환경에 설치된도 플러그인 중 아래 세 건을 점검했다. 버전 문자열은 Jenkins 공식 권고의 표기를 기준으로 적었다.
[Jenkins 공식 보안 권고](https://www.jenkins.io/security/advisory/2026-11-25/) · [KISA 보호나라·KrCERT/CC 권고](https://www.boho.or.kr/kr/bbs/view.do?bbsId=B0000133&categoryCode=&menuNo=205020&nttId=72337&pageIndex=1&searchCnd=1&searchWrd=) · [AhnLab ASEC 권고](https://asec.ahnlab.com/en/96895/)

| 플러그인                            | CVE             | 영향                                                                        | 영향받는 버전                    | 최초 수정 버전                 |
| ----------------------------------- | --------------- | --------------------------------------------------------------------------- | -------------------------------- | ------------------------------ |
| Pipeline: Groovy(`workflow-cps`)    | CVE-2026-136834 | Groovy 인터페이스 필드 초기화 과정에 샌드박스 검사가 누락될 수 있음         | `4403.v471713a_cea_19` 이하      | `4403.4405.va_b_cdb_b_d0b_89f` |
| Script Security (`script-security`) | CVE-2026-136835 | `@Builder` 어노테이션의 컴파일 단계 검증 문제로 샌드박스가 우회될 수 있음   | `1436.v1082791135e4` 이하        | `1436.1438.v3dc5ef7d16f2`      |
| Gradle (`gradle`)                   | CVE-2026-136836 | XML 외부 엔터티(XXE) 처리로 Jenkins 컨트롤러의 민감한 정보가 노출될 수 있음 | `2.21.1282.v024680ce00a_b_` 이하 | `2.22.1283.v53b_41fe4cb_d9`    |

Gradle 취약점은 Develocity의 Maven 자동 주입 기능이 활성화된 컨트롤러에 해당. [Jenkins 공식 영향 범위 및 수정 버전](https://www.jenkins.io/security/advisory/2026-11-25/#fix)

## 2. 플러그인을 업데이트해도 경고가 남은 이유

**Jenkins 관리 -> Plugins -> Updates**에서 현재 설치 버전과 화면에 제시된 업데이트 버전을 비교

| 플러그인         | 업데이트 전 설치 버전     | 처음 제시된 업데이트 버전   |
| ---------------- | ------------------------- | --------------------------- |
| Pipeline: Groovy | `4315.va_e456_c4e7f4f`    | `4400.v300cf4f6cef5`        |
| Script Security  | `1402.v94c9ce464861`      | `1436.1438.v3dc5ef7d16f2`   |
| Gradle           | `2.19.1244.v1f98gg817fec` | `2.22.1283.v53b_41fe4cb_d9` |

새 플러그인을 선택해 업데이트했다. 다운로드가 끝난 뒤 실행 중인 작업이 업슬 때 재시작하는 옵션을 선택했다. 재시작 후 **Installed plugins**에서 Script Security가 `1436.1438.v3dc5ef7d16f2`, Pipeline: Groovy가 `4400.v300cf4f6cef5`로 적용된 것을 확인 했다.
Pipeline: Groovy에 대한 CVE-2026-136834 경고는 그대로 남았다. [Jenkins 플러그인 업데이트 문서](https://www.jenkins.io/doc/book/managing/plugins/#updating-a-plugin)

| Pipeline: Groovy 버전                      | 최소 Jenkins 코어 | 당시 코어 `2.555.1`에 설치 가능 여부 |
| ------------------------------------------ | ----------------- | ------------------------------------ |
| 처음 제시된 `4400.v300cf4f6cef5`           | `2.528.3`         | 가능                                 |
| 보안 수정판 `4403.4405.va_b_cdb_b_d0b_89f` | `2.568.1`         | 불가                                 |

## 3. 기존 Compose 프로젝트와 데이터 볼륨 확인

관리 화면에 Jenkins LTS `2.580.3`이 표시됐다. 운영 Jenkins를 Docker Compose로 관리하고 있었기 때문에, 먼저 실행 중인 컨테이너의 라벨에서 기존 Compose 프로젝트와 서비스 이름을 확인.
[Jenkins LTS 변경 이력](https://www.jenkins.io/changelog-stable/index.html) · [Jenkins 업그레이드 가이드](https://www.jenkins.io/doc/book/upgrading/)

```bash
docker ps --format 'table {{.Names}}\t{{.Image}}'

docker inspect --format \
    'image={{.Config.Image}} project={{index .Config.Labels "com.docker.compose.project"}} service={{index .Config.Labels "com.docker.compose.service"}} compose={{index .Config.Labels "com.docker.compose.project.config_files"}}' \
  example-jenkins
```

예시 출력은 다음과 같음

```text
image=example-ci-jenkins project=example-ci service=jenkins compose=/srv/example-ci/docker-compose.yml
```

기존 Compose 디렉터리에 서비스가 같은 컨테이너를 가라키니는지 확인 후 마운트 목록을 조회

```bash
cd /srv/example-ci
docker compose ps jenkins

docker inspect --format \
  '{{range .Mounts}}{{println .Type .Source "->" .Destination}}{{end}}' \
  example-jenkins
```

이 환경에서 잡, 플러그인, 전역설징 `/var/jenkins_home` 볼륨에 저장돼 있어 SSH 키는 별도 볼륨에 마운트돼 있었음. 재배포전에 마운트 대상과 Jenkins 데이터 백업을 확인. SSH 개인 키와 Jenkins 자격 증명 복구에 필요한 `master.key`는 일반 백업과 분리해 보관한다.
[Jenkins Docker 설치 문서](https://www.jenkins.io/doc/book/installing/docker/) · [Jenkins 백업 가이드](https://www.jenkins.io/doc/book/system-administration/backing-up/)

## 4. 기존 Dockerfile로 빌드하고 Jenkins 서비스 교체

기존 Dockerfile은 `jenkins/jenkins:lts`를 베이스로 사용, 그 위에 `rsync`와 Docker CLI 등 배포 잡에서 사용하는 도구를 설치하는 구조. 구조만 보여주는 예시, 실제 빌드에는 기존 Dockerfile 전체를 사용. [공식 Jenkins Docker 이미지](https://github.com/jenkinsci/docker#usage)

```dockerfile
FROM jenkins/jenkins:lts

USER root

# 기존 rsync 및 Docker CLI 설치 단계

USER jenkns
```

`lts` 태그가 가리키는 베이스 이미지가 바뀌어도 실행 중인 컨테이너는 그대로다. 같은 Compose 프로젝트에 `--pull`로 베이스 이미지를 갱신하며 빌드하고, 새 이미지로 임시 컨테이너를 실행해 코어 버전을 확인했다. 예시 이미지 태그는 Compose에 설정된 값을 사용한다. 이 단계에서 운영 컨테이너는 계속 실행
[Docker Compose build 문서](https://docs.docker.com/reference/cli/docker/compose/build/) · [Jenkins 이미지의 버전 확인 옵션](https://github.com/jenkinsci/docker#passing-jenkins-launcher-parameters)

```bash
docker compose build --pull jenkins && docker run --rm example-ci-jenkins --version
```

```text
2.580.3
```

버전을 확인한 뒤 Jenkins 서비스만 재생성했다. 아래 예시에서 `--no-build --pull never`로 앞에서 검사한 로컬 이미지를 사용한다.
기존 Compose 설정에 따른 마운트는 컨테이너 교체 시 유지된다. [Docker Compose up 문서](https://docs.docker.com/reference/cli/docker/compose/up/)

```bash
docker compose up -d --no-deps --no-build --pull never jenkins
docker compose ps jenkins
```

웹 화면 하단에 실행 중인 코어가 `2.580.3`으로 바뀐 것을 확인. 이제 Pipeline: Groovy 수정판 최소 코어 버전을 충족했다.
보안 패치를 마무리하려면 **Plugins -> Updates -> Check now**에서 목록을 갱신해 수정판을 적용, 재시작 후 **Installed plugins**에서 세 플러그인의 설치 버전을 공식 권고와 대조해야 한다. [Jenkins 업그레이드 후 확인 항목](https://www.jenkins.io/doc/book/upgrading/#after-upgrading)

## 5. 기존 배포에 관한 `UNSTABLE` 이슈 확인

코어 업데이트 후 소스 아카이브를 생성. 이어서 SSH 전송 단계에 오류가 생겼다.

```text
[Pipeline] step
ERROR: Failed to find configuration named [example-deploy] check the global configuration
...
Finished: UNSTABLE
```

`sshPublisher` 단계에서 `configName`으로 Jenkins 전역 설정에 등록된 SSH 대상을 선택. 이번 실행은 이름으로 대상을 찾는 과정에서 중단됐다. 아카이브 전송과 원격 서버 배포 명령 실행은 다음 단계. [Publish Over SSH Pipeline 단계 문서](https://www.jenkins.io/doc/pipeline/steps/publish-over-ssh/)

### 전역 설정 화면과 디스크의 설정을 대조

**Jenkins 관리 -> 시스템 -> Publish over SSH Servers**에서 기존 서버 목록이 비어 있었음. 설정 파일에 대상 이름이 남아있는지 컨테이너 안에서 확인. `grep -Fq`는 일치 여부만 반환하므로 XML 내용은 출력하지 않음

```bash
docker exec example-jenkins sh -c '
[Publish Over SSH Pipeline 단계 문서](https://www.jenkins.io/doc/pipeline/steps/publish-over-ssh/)

if [ -r "$file" ] && grep -Fq "<name>example-deploy</name>" "$file"; then
  echo "기존 SSH 대상이 설정 파일에 있음"
else
  echo "설정 파일 또는 SSH 대상 확인 필요"
fi
'
```

파일에 기존 SSH 대상이 있었음. 화면에 그 대상이 나타나지 않았으므로 컨테이너 시작 로그에 해당 설정을 읽는 과정의 오류를 찾는다

```bash
docker logs example-jenkins 2>&1 |
  grep -Ei -C 5 'BapSshPublisherPlugin|Object typed field|CannotResolveClassException' |
  tail -n 80
```

```text
Failed to load /var/jenkins_home/jenkins.plugins.publish_over_ssh.BapSshPublisherPlugin.xml

Refusing to unmarshal type
'jenkins.plugins.publish_over_ssh.BapSshCommonConfiguration'
to Object typed field 'commonConfig'
in 'jenkins.plugins.publish_over.BPHostConfiguration'.
```

## 6. Publish Over SSH와 의존 플러그인을 업데이트해 복구

`commonConfig`를 처리하는 쪽은 Infrastructure for Publish Over X이고, Publish Over SSH는 그 라이브러리를 사용한다. Publish Over SSH의 릴리스 기록에 `getCommonConfig()`와 `setCommonConfig()` 호환성을 위해 Publish Over 의존성을 올린 변경이 있음. **Jenkins 관리 -> Plugins -> Updates**에서 아래 조합으로 업데이트하고 재시작했음. [Publish Over SSH 릴리스 기록](https://plugins.jenkins.io/publish-over-ssh/releases/) · [Publish Over SSH 공식 의존성 목록](https://plugins.jenkins.io/publish-over-ssh/dependencies/)

| 플러그인                                           | 복구 버전             |
| -------------------------------------------------- | --------------------- |
| Publish Over SSH (`publish-over-ssh`)              | `414.v613c7a_be5a_d9` |
| Infrastructure for Publish Over X (`publish-over`) | `242.vf56f6892cb_b_a` |

재시작 후 **SSH Servers**에서 기존 대상이 다시 표시됐다. **Test Configuration**으로 연결을 확인한 뒤 다시 실행. 기존 설정을 사용해 아카이브 전송과 원격 배포가 다시 동작하는 것을 확인함으로써 보안패치도 이루어지고 빌드도 정상 동작하는 것을 확인하였다.
