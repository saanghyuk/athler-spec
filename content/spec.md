# 신규 유저 첫 화면 개인화 실험 — 구현 스펙

이전 전달드렸던 실험 설계 문서(`athler_실험설계.pdf`)에 맞춰 애슬러 개발팀이 구현해야 할 항목입니다.

## 전체 유저 Flow

```
신규 유저 가입
    ↓
설문 3문항 (완료 / 스킵 / 미도달)
    ↓
첫 화면 랜덤 배정 (A / B / C / D) — 모든 유저 대상
    ↓
이후 행동 측정 (상품 상세 / 장바구니 / 구매 등)
```

---

## 1. 온보딩 설문 (3문항)

가입 직후, 첫 화면 노출 전에 아래 3문항을 순서대로 노출합니다.

| # | 질문 | 선택지 (4지선다, 단일 선택) |
|---|---|---|
| Q1 | 쇼핑할 때 가장 중요한 것은? | 가격 / 품질 / 브랜드 / 스타일 |
| Q2 | 쇼핑 스타일은? | 가격비교 / 마음에 들면 바로 구매 / 세일 기다림 / 편의 중시 |
| Q3 | 관심 카테고리는? | 정장 / 골프 / 아웃도어 / 스포츠 |

- 최대한 많은 유저가 끝까지 답하도록 UI는 간결하게 (진행률 표시, 버튼 명확)
- **설문 완료 시 10% 가입 쿠폰 지급** 방식 등으로 유인하는 것을 권장합니다 (응답률 극대화 → 실험 데이터의 양과 질이 모두 좋아짐)

### 건너뛰기 허용 여부

| 선택지 | 설명 | 이벤트 | 추천 |
|---|---|---|---|
| A. 건너뛰기 버튼 없음 | 설문 완료해야 다음 단계 진행 | `survey_completed` 만 전송 | 🟡 옵션 |
| **B. 건너뛰기 버튼 있음** | 유저가 원하면 스킵 가능 (UX 유연) | `survey_completed` + `survey_skipped` 두 이벤트 모두 필요 | ✅ **추천** |

**선택지 B 를 추천하는 이유**:

- 애슬러 현재 기본 정책과 일치하여 추가 UX 변경 부담 없음
- 유저 선택권 보장 (UX 친화적)
- **스킵 행위 자체가 리서치 가치 있는 시그널** — "설문으로 추가 데이터를 얻는 비용" vs "Pre-install 광고 데이터만으로 얻는 가치" 를 대조할 수 있는 근거가 됨. 일부 유저가 스킵해도 광고 데이터만으로 유의미한 개인화가 가능한지를 보여주는 evidence 가 됨.

---

## 2. 첫 화면 랜덤 배정 (4개 Arm)

**설문 응답 여부와 무관하게**, 모든 신규 유저를 4개 페이지 중 하나로 **25:25:25:25 랜덤 배정**합니다. 설문을 완료한 유저는 완료 직후, 스킵한 유저는 스킵 직후, 설문 화면 자체에 도달하지 못한 유저는 첫 진입 시점에 배정됩니다.

> 💡 **랜덤 배정은 설문 답변과 독립적이어야 합니다** — 답변에 따라 Arm 을 결정하면 인과 효과 추정이 불가능해집니다. 설문은 어디까지나 **세그먼트 분석용**(어떤 답변 유저가 어느 Arm 에서 잘 전환되는지) 정보 수집입니다.

| Arm | 첫 화면 | 특성 |
|---|---|---|
| A | Style 탭 | 다양한 코디셋 |
| B | 유명 브랜드 페이지 | 인지도 높은 브랜드 |
| C | 가성비 브랜드 페이지 | 가격 경쟁력 있는 브랜드 |
| D | 스포츠 / 골프 / 아웃도어 | 특정 카테고리 |

- **B / C / D 는 기존 온보딩 페이지 그대로** 사용
- 배정은 user_id 기준 고정 (앱 재진입 시에도 동일 Arm 유지)
- **10% 가입 쿠폰은 모든 Arm 공통** (쿠폰은 건드리지 않고 첫 화면만 변경)

> **구현 힌트**: `arm_index = hash(user_id + "first_screen_personalization_v1") % 4` → `0:A / 1:B / 2:C / 3:D`. hash 한 번 통과시켜야 user_id 패턴에 의한 편향 방지되고, 실험 이름을 salt 로 같이 쓰면 이후 다른 실험과 독립 배정됩니다. user_id 기준이라 앱 재실행해도 같은 Arm 유지됨 (별도 저장 불필요).

---

## 3. Airbridge 이벤트 태깅

필요한 이벤트는 **2개**입니다. 나머지 Funnel 이벤트는 기존 태깅 그대로 사용하며, 유저 ID 기준으로 조인합니다.

### 3-1. 설문 답변 이벤트 (신규)

설문 3문항 제출 직후 1회 전송. 기존에 사용 중이신 `airbridge.onboarding` 이벤트(`ab_test_onboarding_v2`) 와는 **Label 이 다르므로 데이터는 완전히 분리**됩니다. 분석 시 `label = "first_screen_personalization_v1"` 로 필터합니다. Custom attrs 의 `name` key 도 기존 onboarding 이벤트 컨벤션과 동일하게 맞췄습니다.

```
Event Category : airbridge.onboarding
Action         : "survey_completed"
Label          : "first_screen_personalization_v1"
Custom Attrs   : {
                   "name": "first_screen_personalization_v1",
                   "q1":   "quality",      // Q1 답변 (영문 slug)
                   "q2":   "sale_wait",    // Q2 답변
                   "q3":   "golf"          // Q3 답변
                 }
```

**답변 값은 영문 slug 사용 권장** (한글은 띄어쓰기/특수문자 인코딩 이슈 가능). UI 표시는 한글 그대로 두시고 이벤트 전송 시점에만 slug 매핑:

| 질문 | 한글 라벨 → 영문 slug |
|---|---|
| Q1 | 가격→`price` / 품질→`quality` / 브랜드→`brand` / 스타일→`style` |
| Q2 | 가격비교→`compare` / 마음에 들면 바로 구매→`impulse` / 세일 기다림→`sale_wait` / 편의 중시→`convenience` |
| Q3 | 정장→`suit` / 골프→`golf` / 아웃도어→`outdoor` / 스포츠→`sports` |

#### (선택지 B 채택 시) 설문 스킵 이벤트 추가

섹션 1 의 선택지 B (건너뛰기 버튼 있음) 로 가신다면, 아래 이벤트도 함께 전송 부탁드립니다. 전송 시점은 **유저가 "건너뛰기" 버튼을 명시적으로 탭한 순간**입니다 (앱 종료 / 백그라운드 / 네트워크 끊김 등은 추적 불가능하므로 제외).

```
Event Category : airbridge.onboarding
Action         : "survey_skipped"
Label          : "first_screen_personalization_v1"
Custom Attrs   : {
                   "name":    "first_screen_personalization_v1",
                   "skip_at": "Q0" | "Q1" | "Q2"
                                  // Q0 = 한 문항도 답 안 하고 스킵
                                  // Q1 = Q1 답하고 Q2에서 스킵
                                  // Q2 = Q1, Q2 답하고 Q3에서 스킵
                 }
```

(선택지 A 로 가신다면 이 이벤트는 전송하지 않으셔도 되며, 미완료자는 분석 시 "`survey_completed` 이벤트 없음" 으로 자연 식별됩니다.)

### 3-2. 첫 화면 노출 이벤트 (신규 — 기존 패턴 재활용)

**4개 Arm 페이지에 첫 진입할 때 1회만** 전송 (재진입 시에는 전송하지 않음). 다른 페이지엔 붙이지 않음.

```
Event Category  : airbridge.ecommerce.productList.viewed
Action          : "first_screen"
Semantic Attrs  :
    productListID = "style" | "popular_brand" | "value_brand" | "sports_golf_outdoor"
    products      = 페이지에 노출된 상위 10개 상품
                    [{ productID, name, price, currency, position, brandID, brandName,
                       categoryID, categoryName }, ...]
```

- 같은 유저의 재진입 시에는 이벤트를 전송하지 않도록 앱 측에서 dedupe 부탁드립니다 (실험 분석에서 노출 1회 기준 사용).
- `products[]` 에 **상위 10개 상품**을 함께 넣는 이유: 이후 분석에서 "어떤 상품이 노출되었는지" 를 control variable 로 쓰기 위함
- `categoryID` / `categoryName` 은 가능한 경우에만 (섹션 3-3 의 카테고리 태깅 추가 요청과 연결됨)

### 3-3. Funnel 이벤트 (기존 유지, 추가 작업 없음)

애슬러가 이미 잘 수집 중이라 **그대로 둡니다**.

- `airbridge.ecommerce.product.viewed` — PDP (상품 상세) 진입
- `airbridge.ecommerce.product.addedToCart` — 장바구니 담기
- `airbridge.initiateCheckout` — 결제 시작 (결제 페이지 진입)
- `airbridge.ecommerce.order.completed` — 결제 완료 (주문 성공)
- `airbridge.addToWishlist` — 찜하기

#### 🤔 확인할 점 (이벤트 전송 시점 명확화)

분석 정확도를 위해 아래 이벤트들의 **정확한 전송 시점** 을 한 번 확인하면 좋겠습니다:

- **`initiateCheckout` 시점?** — "구매하기" 버튼 탭 시점인지, 결제 페이지 로드 완료 시점인지, PG사 결제창 띄우는 시점인지에 따라 funnel 해석이 달라짐.
- **`order.completed` 시점?** — PG사 결제 승인 시점인지, 주문 저장 완료 시점인지, 결제 완료 페이지 로드 시점인지.
- **`selectProductOption` / `completeProductOption`** — 쿼리 결과상 가장 많이 전송되는 custom event 중 하나 (각각 1.5M / 525K 건). 사이즈/색상 옵션 선택 관련으로 추정되는데 정확한 정의 확인 필요. 실험 분석에 활용 가능한지 검토.
- **`addToWishlist` 정의** — 찜하기 = 위시리스트로 가정 중. 맞는지 확인.
- **결제 취소 / 환불** — `airbridge.ecommerce.order.canceled` 가 있긴 하지만, 실제 취소·환불 발생 시점에 전송하는지 (주문 직후 취소만 잡히는지, 추후 환불도 잡히는지) 확인.

분석 시 **Airbridge Device UUID (`AIRBRIDGEGENERATEDDEVICEUUID`) 로 설문 / 첫화면 / 구매 이벤트를 조인**합니다 (모든 이벤트에 100% 채워져 있어 추가 작업 불필요).

> ⚠️ **실험 시작 전 기존 이벤트 점검 부탁드립니다**
>
> 실험 분석 정확도를 위해 아래 4개 이벤트가 **누락 없이 정상 전송되는지**, 그리고 각 이벤트에 **금액 / 상품 정보 / 거래 ID** 등 핵심 필드가 빠짐없이 채워지고 있는지 실험 시작 전에 다시 한번 점검 부탁드립니다.
>
> **점검 대상**: `product.viewed` / `product.addedToCart` / `initiateCheckout` / `order.completed`
>
> **점검 항목**:
>
> - 이벤트 누락 (특정 화면이나 결제 경로에서 빠지지 않았는지)
> - 금액 (Goal Value) 누락
> - 상품 정보 (`products[]` 안의 productID / name / brandName / price) 누락
> - 거래 ID (`transactionID`, `order.completed` 한정) 누락
>
> 에어브릿지에서도 Snowflake 원천 데이터로 사전 확인한 결과 **모든 핵심 필드 99.8% 이상 잘 채워지는 양호한 상태** 입니다. 다만 `product.viewed` 에서 **`products[]` 배열이 비어있는 이벤트 1,099건 (전체의 0.1%)** 이 발견되어, 이 부분은 **원인 한 번 확인 부탁드립니다** (상품 데이터 로드 전 전송 / 삭제·숨김 상품 / 특수 상품 등이 원인일 수 있음).
>
> **추가 태깅 요청 — `categoryName` / `categoryID`**
> 현재 모든 이벤트에서 카테고리 필드가 0% 채움 상태입니다. 카테고리 단위 분석 ("어떤 Arm 에서 어떤 카테고리 상품이 잘 팔렸는지") 을 위해 가능하시면 추가 태깅 부탁드립니다. (필수는 아니지만 있으면 분석 풍부도 크게 향상)

---

## 4. (옵셔널) CRM 메시지 태깅 — 확장 분석용

이번 실험의 **주 목적은 첫 화면 개인화 효과 측정**입니다. 아래 CRM 메시지 태깅은 **필수가 아니며**, 추가 공수가 들어가는 부분이라 **애슬러 내부 리소스 상황에 따라 판단**해 주시면 됩니다. 구현하지 않으셔도 본 실험 분석에는 지장이 없습니다.

다만 만약 함께 태깅된다면, _"Arm A (Style) 로 배정된 유저 중 골프 카테고리 메시지 받은 사람의 전환율"_ 이나 _"어떤 설문 응답 유저에게 세일 메시지가 특히 잘 먹히는지"_ 같은 **확장 분석**이 가능해집니다.

구현하실 경우 아래 **두 방식 중 편한 것 하나** 선택해 주세요.

### 옵션 1. Braze 메시지 deep link 에 파라미터 심기 (간단)

Braze 에서 나가는 모든 메시지의 랜딩 deep link 에 카테고리 파라미터를 붙이는 방식.

```
예: {애슬러 deep link 스킴}://home?campaign_id=2026_golf_spring&category=golf
```

→ 유저가 메시지 탭하는 순간 Airbridge deep link 이벤트로 **자동 캡쳐**됩니다. 추가 이벤트 구현 불필요. (실제 스킴은 애슬러에서 기존에 사용 중이신 것 그대로 쓰시면 됩니다.)

- ✅ 개발 리소스 최소
- ❌ 메시지 받고 **안 누른 유저**는 추적 불가

### 옵션 2. 앱에서 Custom Event 쏘기 (정밀)

Athler 앱이 Braze 메시지를 받을 때 / 노출될 때 / 탭할 때 Airbridge 커스텀 이벤트 전송.

```
Event Category : crm_message_sent | crm_message_clicked
Action         : "push" | "inapp" | "email"
Label          : 캠페인 ID
Custom Attrs   : {
                   "category": "golf" | "suit" | "sports" | "sale" | ...,
                   "campaign_id": "2026_golf_spring"
                 }
```

- ✅ 발송 / 노출 / 클릭 전 단계 추적 가능
- ❌ 앱 측 구현 작업 필요

### 추천

**옵션 1이 작업량이 훨씬 적고** 대부분의 분석에 충분합니다. 정밀한 funnel 추적이 필요하면 옵션 2로 가시거나, 옵션 1 먼저 붙이고 나중에 옵션 2로 확장해도 됩니다.

---

## 애슬러에게 요청드리는 것

1. 위 항목들의 구현 가능 일정 공유
2. 4개 Arm 페이지 확정 (스크린샷 / URL)
3. 상품 상위 10개 캡쳐 방식 합의 (페이지 최상단 기준)
4. **이벤트 품질 더블체크** — 섹션 3-3 참고. 에어브릿지에서 사전 점검한 결과 전반적으로 양호하나, 애슬러 측에서 **(1) 실험 시작 전 신규 이벤트 누락 없는지 최종 확인**, **(2) `product.viewed` 1,099건 빈 배열 원인 파악**, **(3) `categoryName` / `categoryID` 추가 태깅 가능 여부 회신** 부탁드립니다
5. **(옵셔널) CRM 메시지 태깅 여부** — 섹션 4 참고. 리소스 여유가 있을 때 옵션 1 / 옵션 2 중 편한 쪽 선택 (필수 아님)
6. QA 포인트: (1) 배정 25:25:25:25 균형, (2) 이벤트 중복 전송 없음

---

## Creative 저장 요청

실험 기간 동안 **집행하신 모든 광고 Creative (이미지 / 영상 / 카피) 를 저장해 두시기를 부탁드립니다.**

- 이후 저장하신 Creative 를 저희가 요청드려 Airbridge 로 들어온 **`creativeID` 와 실제 Creative 를 매핑**합니다.
- 이를 통해 **유저가 어떤 Creative 에 반응해서 유입되었는지, 그리고 어떤 Arm 에서 어떤 Creative 가 잘 먹혔는지**까지 분석 가능해집니다. 첫 화면 개인화 분석에 광고 Creative 레이어를 더해 훨씬 입체적인 인사이트를 뽑을 수 있습니다.
