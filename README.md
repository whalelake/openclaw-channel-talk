# OpenClaw Channel Talk 확장

[![npm version](https://img.shields.io/npm/v/@luv20100918/channel-talk.svg)](https://www.npmjs.com/package/@luv20100918/channel-talk)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

OpenClaw AI 에이전트와 채널톡(Channel Talk)을 연동하는 플러그인입니다. 팀 채팅과 고객 상담 채널 모두에서 AI 봇을 운영할 수 있습니다.

## 주요 기능

- ✅ 채널톡 메시지 수신 및 자동 응답
- ✅ 팀 채팅(group)과 고객 채팅(userChat) 모두 지원
- ✅ 그룹 채팅에서 키워드 기반 봇 트리거
- ✅ 그룹 허용 목록(`groupAllowFrom`)으로 응답 채널 제한
- ✅ HMAC-SHA256 웹훅 서명 검증
- ✅ 페어링 기반 접근 제어 (OpenClaw 내장)
- ✅ Function(커맨드) 엔드포인트 지원
- ✅ Webhook 엔드포인트 지원
- ✅ 완전한 TypeScript 지원

## 설치

```bash
cd ~/.openclaw/extensions
git clone https://github.com/whalelake/openclaw-channel-talk channel-talk
cd channel-talk
npm install
```

또는 npm으로 설치:

```bash
npm install @luv20100918/channel-talk
```

## 설정

### 1. 채널톡 API 자격 증명 발급

1. 채널톡 관리자 페이지 → 설정 → API로 이동
2. 새 API 키 생성
3. Access Key와 Access Secret 복사

### 2. OpenClaw 설정

`~/.openclaw/openclaw.json`에 다음을 추가합니다:

```json
{
  "channels": {
    "channel-talk": {
      "enabled": true,
      "accounts": {
        "default": {
          "enabled": true,
          "accessKey": "YOUR_ACCESS_KEY",
          "accessSecret": "YOUR_ACCESS_SECRET",
          "botName": "봇 이름",
          "dmPolicy": "pairing",
          "allowFrom": [],
          "triggerKeywords": ["봇", "AI"],
          "webhookSecret": "YOUR_WEBHOOK_SECRET"
        }
      }
    }
  }
}
```

또는 CLI로 설정:

```bash
openclaw config set channels.channel-talk.enabled true
openclaw config set channels.channel-talk.accounts.default.accessKey "YOUR_KEY"
openclaw config set channels.channel-talk.accounts.default.accessSecret "YOUR_SECRET"
openclaw config set channels.channel-talk.accounts.default.botName "봇 이름"
```

### 3. 채널톡 웹훅 연동

#### Webhook 엔드포인트 (메시지 수신)
- URL: `http://YOUR_SERVER:18789/webhooks/channel-talk/default`
- Method: POST

> ⚠️ **참고:** 채널톡 Webhook은 고객 응대 시나리오 위주로 설계되어 있습니다. **팀 내부 채팅 봇 용도라면 아래 Function(커맨드) 방식을 권장합니다.**

#### Function 엔드포인트 (커맨드) — 권장
1. 채널톡 → 앱스토어 → 커스텀 Function으로 이동
2. 새 Function 생성
3. Function URL: `http://YOUR_SERVER:18789/functions/channel-talk/default`
4. Method: PUT

**프로덕션 환경:** Tailscale 또는 ngrok을 사용해 로컬 OpenClaw 게이트웨이를 안전하게 외부에 노출하세요.

#### 웹훅 서명 검증 (선택)

채널톡 대시보드의 Webhook 설정에서 서명 시크릿을 확인한 뒤 `webhookSecret` 항목에 입력하면, 위조 요청을 HMAC-SHA256으로 자동 차단합니다. 설정하지 않으면 검증을 건너뜁니다.

## 사용법

### 페어링 시스템

접근 제어를 위해 OpenClaw 내장 페어링 시스템을 사용합니다:

1. 사용자가 메시지 전송 → 페어링 코드 수신
2. 봇 관리자가 승인: `openclaw pairing approve channel-talk <코드>`
3. 이후 사용자가 봇과 대화 가능

```bash
# 대기 중인 페어링 요청 목록
openclaw pairing list channel-talk

# 요청 승인
openclaw pairing approve channel-talk ABC123XY
```

### 그룹 채팅 (팀 채팅)

기본적으로 그룹 채팅에서는 트리거 키워드가 포함된 메시지에만 응답합니다:

```json
{
  "triggerKeywords": ["봇", "AI", "@assistant"]
}
```

특정 그룹의 모든 메시지에 응답하려면:

```json
{
  "groupAllowFrom": ["540639", "123456"]
}
```

### 메시지 전송

OpenClaw CLI 또는 스킬에서:

```bash
# 그룹 채팅으로 전송
openclaw message channel-talk:@그룹이름 "안녕하세요!"
openclaw message channel-talk:540639 "안녕하세요!"

# 사용자 채팅으로 전송
openclaw message channel-talk:userChatId "안녕하세요!"
```

## 설정 옵션

| 옵션 | 타입 | 기본값 | 설명 |
|------|------|--------|------|
| `enabled` | boolean | `false` | 확장 활성화 여부 |
| `accessKey` | string | - | 채널톡 API Access Key |
| `accessSecret` | string | - | 채널톡 API Access Secret |
| `botName` | string | - | 채널톡에 표시될 봇 이름 |
| `dmPolicy` | string | `"pairing"` | 접근 제어 방식: `"open"`, `"pairing"`, `"allowlist"`, `"disabled"` |
| `allowFrom` | string[] | `[]` | 허용할 사용자 ID 목록 (allowlist 모드) |
| `groupAllowFrom` | string[] | `[]` | 봇이 응답할 그룹 ID 목록 (미설정 시 전체) |
| `triggerKeywords` | string[] | `[botName]` | 그룹 채팅에서 봇을 트리거하는 키워드 |
| `webhookSecret` | string | - | HMAC-SHA256 웹훅 서명 검증용 시크릿 |

## 아키텍처

```
channel-talk/
├── src/
│   ├── api.ts        # 채널톡 REST API 클라이언트
│   ├── channel.ts    # OpenClaw ChannelPlugin 구현체
│   ├── webhook.ts    # 수신 메시지 웹훅 핸들러
│   ├── function.ts   # Function/커맨드 핸들러
│   ├── runtime.ts    # 런타임 컨텍스트 관리
│   └── utils.ts      # JSON 파싱, 서명 검증 유틸리티
├── index.ts          # 플러그인 진입점
└── package.json
```

## 문제 해결

### 메시지가 수신되지 않을 때

1. 채널톡 서버에서 웹훅 URL로 접근 가능한지 확인
2. API 자격 증명이 올바른지 확인
3. OpenClaw 게이트웨이 로그 확인: `tail -f /tmp/openclaw/openclaw-*.log`

### 페어링이 작동하지 않을 때

1. `dmPolicy`가 `"pairing"`으로 설정되어 있는지 확인
2. 페어링 요청 목록 확인: `openclaw pairing list channel-talk`
3. 요청 승인: `openclaw pairing approve channel-talk <코드>`

### 그룹 채팅에서 봇이 응답하지 않을 때

1. `triggerKeywords` 설정 확인
2. `groupAllowFrom`이 설정된 경우 해당 그룹 ID가 포함되어 있는지 확인
3. 사용자가 페어링 승인을 받았는지 확인 (그룹 채팅에도 페어링 시스템 적용)

## 기여

PR은 언제나 환영합니다.

1. 레포지토리 포크
2. 기능 브랜치 생성 (`git checkout -b feature/새기능`)
3. 변경 사항 커밋 (`git commit -m '새기능 추가'`)
4. 브랜치 푸시 (`git push origin feature/새기능`)
5. Pull Request 오픈

## 라이선스

MIT License — 자세한 내용은 [LICENSE](LICENSE) 파일을 참조하세요.

## 링크

- [OpenClaw 문서](https://docs.openclaw.ai)
- [채널톡 API 문서](https://developers.channel.io)
- [이슈 트래커](https://github.com/whalelake/openclaw-channel-talk/issues)

---

OpenClaw를 위해 만들어진 채널톡 플러그인 🦞
