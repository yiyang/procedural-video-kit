# 火山引擎 Seed TTS 3.0

`pvk tts --backend volc`（**可选后端；默认是免费的 edge-tts，只有明确点名要火山时才用**）。火山音色更像真人，支持情绪，并且**同一次流式响应里就带字词级对齐**，不用事后再做强制对齐。

## 开通与凭证

1. 火山引擎控制台 → 语音技术 → 语音合成（大模型版）→ 开通
2. 取 API Key，导出环境变量（**不要写进脚本或提交进仓库**）：

```bash
export VOLC_API_KEY=你的key
```

试用版企业首次开通有免费额度；按量计费按字符算，一条 3 分钟口播稿的成本可以忽略。

## 一条命令

```bash
pvk tts lines.json --out work/audio \
    --backend volc \
    --unit block \
    --voice multi_male_m191_v3_uranus_bigtts \
    --speed 1.12 \
    --emotion serious \
    --srt work/cut.srt
```

| 参数 | 说明 |
|---|---|
| `--voice` | 音色 ID，见下表 |
| `--speed` | 绝对倍率（1.12 = 快 12%）。与 edge 的 `rate` 百分比不同，pvk 会把 lines.json 里的 `rate` 折算进这个倍率 |
| `--emotion` | `happy` `sad` `angry` `surprised` `fearful` `disgusted` `calm` `serious`；也可在 lines.json 逐句写 `"emotion"` |
| `--unit` | `block`（默认，edge/volc 通用）= 整稿/按幕/按块一次请求；`line` = 逐句请求，每句重新起调（多人对话/逐句改语速时才用） |
| `--block-chars` | `unit=block`：每块字符上限，0 = 整篇一次；lines 每行带 `act` 字段时自动按幕切 |
| `--block-gap` | `unit=block`：块与块之间的静音秒数，默认 0.45 |
| `--api-key` | 覆盖环境变量 |

### 整稿一次请求（`--unit block`，2026-12-19 起正式交付必用；12-25 起 edge 也默认走同一算法）

**为什么不能按句发**：逐句模式下每次请求只带一句话，模型每句独立采样、重新起调，前一句的尾音、气息、重音带不到下一句。2026-12-19 科普老杨第 11 期（小天空、speed 1.1、emotion serious、78→66 句）实测：句内语速 4.63~8.55 字/秒，均值 6.01，句间标准差 0.81；说话段平均电平 −28.4 ~ −20.2 dB，差 8 dB。小天空本身有没有加重波动没做对照，但逐句独立采样这件事本身就足够造成断层。后半段为了压时长删掉 12 句、重排停顿到 0.30~0.54s，把原本就不相连的气口拼得更碎，是第二重原因。

**怎么做**：

- 最终稿整篇送一次；接口有长度限制时按幕（lines.json 每行加 `"act": 1..6`）或 `--block-chars 600` 整行整行切块，**不能再按句切**。
- 一次请求一个音色一个 emotion；逐行 `rate`/`pitch`/`emotion` 在整稿模式下忽略。停顿、重音、句间呼吸交给模型（行尾没标点的行会补逗号再拼）。
- 响应回来后用字级 alignment 回填每句 `start`/`spk_end`（首末字时刻），`end` 算到下一句开口前；`words` / `groups` 照旧可锚字。`timeline.json` 记 `"unit": "block"`，会话代码不用改。
- 缓存按块存 `work/audio/blocks/bNN_<hash>.wav|.words.json`，改一块只重配一块。
- 稿子要改就改字，按最终稿整稿重配；删句不要拿剪接补。
- 已实测：2026-12-20~21 科普老杨第 13、14 期用 `--unit block` 整稿一块合成（小天 1.1）跑通并交付。

### 音色

`pvk/volc.py` 的 `VOLC_VOICES` 收了 25 个中文 3.0 音色（照 2026-11-27 官方表）。标「实测」的 11 个是 2026-12-15 在该 key 下逐个出过音频的；其余未实测，第一次用先出一句确认（ID 拼错会报 403，见下方踩坑）。

**通用场景**

| ID | 听感 |
|---|---|
| `multi_male_m191_v3_uranus_bigtts` | 云舟·男声沉稳解说（默认，知识/财经类首选，实测） |
| `multi_male_taocheng_v3_uranus_bigtts` | 小天·男声，更年轻 |
| `multi_female_tuanzi_v3_uranus_bigtts` | 团子·女声（实测） |
| `multi_female_zhixingnv_v3_uranus_bigtts` | 知性女声（对话/讲解首选，实测） |
| `multi_female_xinlingjitang_v3_uranus_bigtts` | 心灵鸡汤·女声 |
| `multi_female_wenrouxiaoya_v3_uranus_bigtts` | 温柔小雅·女声（实测，约 4.0 字/秒） |
| `multi_male_youyoujunzi_v3_uranus_bigtts` | 悠悠君子·男声，书卷气（豆包同款，实测） |
| `multi_female_wenroushunv_v3_uranus_bigtts` | 温柔淑女·女声（番茄小说同款，实测） |
| `multi_male_yangguangqingnian_v3_uranus_bigtts` | 阳光青年·男声（实测） |

**有声阅读**

| ID | 听感 |
|---|---|
| `multi_male_xuanyijieshuo_v3_uranus_bigtts` | 悬疑解说·男声，紧张叙事（抖音同款）——战役、悬案 |
| `multi_male_shenyeboke_v3_uranus_bigtts` | 深夜播客·男声，谈话感（剪映同款）——随笔、观点 |
| `multi_male_qingcang_v3_uranus_bigtts` | 擎苍·男声，说书腔（番茄/豆包/剪映同款）——古风、历史 |
| `multi_female_xiaoxue_v3_uranus_bigtts` | 儿童绘本·女声 |
| `multi_female_shaoergushi_v3_uranus_bigtts` | 少儿故事·女声 |

**视频配音**

| ID | 听感 |
|---|---|
| `multi_female_liuchangnv_v3_uranus_bigtts` | 流畅女声（实测） |
| `multi_female_qiaopinv_v3_uranus_bigtts` | 俏皮女声（吐槽/轻松向，实测） |
| `multi_female_tvbnv_v3_uranus_bigtts` | TVB女声·港剧腔（抖音同款） |
| `multi_male_yizhipiannan_v3_uranus_bigtts` | 译制片男·译制片腔（抖音同款）——怀旧、小城 |
| `multi_male_ruyayichen_v3_uranus_bigtts` | 儒雅逸辰·男声 |
| `multi_female_mizai_v3_uranus_bigtts` | 黑猫侦探社咪仔·女声，叙事（抖音同款） |
| `multi_male_liangsangmengzai_v3_uranus_bigtts` | 亮嗓萌仔·男声 |
| `multi_male_lanyinmianbao_v3_uranus_bigtts` | 懒音绵宝·男声 |

**陪聊**

| ID | 听感 |
|---|---|
| `multi_female_chunribu_v3_uranus_bigtts` | 春日部姐姐·女声（实测） |
| `multi_male_kailangdidi_v3_uranus_bigtts` | 开朗弟弟·男声（实测） |
| `multi_female_xiaohe_taiwan_v3_uranus_bigtts` | 小何·台湾腔女声 |

完整列表（含英文、方言、客服、角色扮演等，未收进 `VOLC_VOICES`）见官方音色表：https://www.volcengine.com/docs/doubao-voice/voice-list-3-0-1

选音色别只盯前三个：**同一栏目定住一个，跨栏目错开**。眼下「科普老杨 / 观点片 / 小城地图 / 地图上的战争」四个都用云舟，是成片听感单一的最大来源；各栏目现在用谁、备选是谁，见 `SKILL.md` §2.5 与 `docs/series.md`。换档只从下一期起，别动已发的。

> **踩坑（2026-12-12）**：音色 ID 必须和官方音色表**逐字一致**。我之前臆造了 `multi_female_s190` / `s208` 这种编号，全部返回 HTTP 403，误判成"账号只开通了男声、女声没授权"，差点去用男声升调假装女声。真相是：**开通 TTS 3.0 就好比拿到整张音色表的访问权，不按音色分别授权**；403 在这里是"音色 ID 不存在"，不是"没权限"。遇到 403 先拿官方表核对 ID 拼写，再怀疑 key。

同一支片子里换音色做"双人对话"时，把 `voice` 写进 lines.json 的每一句；再加一个 `speaker` 字段（`"M"`/`"F"`），tts.py 会透传进 timeline，画面层可据此判定谁在说话。

### 方言口音（音色本身带口音，不是靠台词写方言词）

TTS 3.0 原生支持 17 种中文方言，关键是 `language_code` 参数——它让**音色用方言念**，跟台词文字写不写方言词是两码事。用户说"要东北话音色"指的是这个，别只在稿子里堆"咋地、嘎嘎"然后交差（2026-12-12 踩过）。

```python
from pvk.volc import synth, VOLC_DIALECTS
# 东北话：language_code="zh-CN-x-dongbei"，可叠加 dialect_boost=True 增强口音
audio, groups = synth(text, voice, key, emotion="happy",
                      language_code=VOLC_DIALECTS["dongbei"], dialect_boost=True)
```

- 方言代码表在 `pvk/volc.py` 的 `VOLC_DIALECTS`（dongbei / beijing / sichuan / shanghai / henan …共 17 种，yue 是 `yue`）。
- 方言口音 + 方言台词词叠加效果最好（东北话音色念东北话词）。
- 实测：同一句文本，带 `language_code=zh-CN-x-dongbei` 的音频字节数比普通话版大约 30%，发音内容确实变了（不是空参数）。
- 大模型 TTS 每次合成有采样随机性，同一句两次字节不同是正常的，别误判成参数没生效；判断方言是否生效要比较"带/不带 language_code"的平均差异。
- 方言版语速通常比普通话慢（东北话版 80 句 468s vs 普通话版 430s），**片长和 timeline 必须用方言版重新生成**，不能沿用旧的新增静音计算。

## 协议（自己调接口时照抄）

```http
POST https://voice.cn-beijing.volces.com/api/v3/text-to-speech/{VOICE}/streaming
X-Api-Key: <key>
Content-Type: application/json

{"text": "...",
 "model_id": "doubao-seed-tts-3.0",
 "voice_settings": {"speed": 1.12, "emotion": "serious"},
 "enable_subtitle": true,
 "enable_inline_tag": true}
```

响应是 NDJSON，一行一个 JSON：

| 行 | 字段 |
|---|---|
| 音频块 | `{"audio": "<base64>"}` |
| 对齐事件 | `{"event": "alignment", "text": "...", "words": [{"word","startTime","endTime"}]}` |

**三个必须记住的点**（每一个都让我们返工过）：

1. 判断对齐事件要写 `d.get("event") == "alignment"`。找 `"subtitle"` 字段、或读 `offset`/`duration`，都拿不到任何东西——而且不报错，只是 cue 列表为空，下游所有卡点静默退化到整句粒度。
2. `startTime` / `endTime` **单位就是秒**。edge-tts 是 100ns tick，除以 1e7；火山不用除。
3. 音频块用 `d["audio"]` 取，不是 `d["data"]`。

`enable_inline_tag: true` 时可以在文本里嵌停顿标记，例如 `"先说结论<#0.4#>这不是碾压"`。

## 时间轴里多了什么

volc 会在每个 line 上多给一组 `groups`（按标点切出的短语级 cue），以及 `spk_end`：

```json
{"i": 0, "text": "先说结论，这不是谁碾压谁的问题。",
 "start": 0.6, "end": 3.58, "spk_end": 3.28,
 "words":  [{"t": 0.6, "d": 0.2, "w": "先"}, ...],
 "groups": [{"text": "先说结论，这不是谁碾压谁的问题。", "start": 0.6, "end": 3.08}]}
```

- `spk_end` 是**最后一个字说完的时刻**，`end` 是音频文件结束。神经语音每个片段尾部都垫了静音，按 `end` 算句间停顿会虚高，甚至算出负数。`pvk audit` 和时间轴排布都按 `spk_end` 走。
- `groups` 让字幕可以按短语切，而不是按整句——短语切分与语音的换气位置天然一致。

## 在场景里用这些 cue

```js
// 逐字高亮（卡拉 OK）
const w = PVK.wordAt(t);
if (w) { /* w.word, w.index, w.u 是这个字的 0→1 进度 */ }

// 按短语上字幕（比整句更跟读）
const g = PVK.groupAt(t);
if (g) drawCaption(g.group.text);

// 把某个动作钉在具体的字上，而不是句首
const L = TIMELINE.lines[6];
const hit = L.words.find(x => x.w === "便宜").t;
const e = PVK.at(t, hit, 0.5);
```

## 选哪个 backend

| 场景 | backend |
|---|---|
| 草稿、CI、离线跑通全链路 | `silent`（只算时长，不合成） |
| 日常与正式交付（默认） | `edge`（免费、零配置、整稿 block） |
| 用户明确点名、要人味和情绪 | `volc`（需 `VOLC_API_KEY`） |

`pvk doctor` 会显示 `volc tts` 是 `key set` 还是 `no key`；没有 key 时 edge 照常可用。

## 失败排查

| 症状 | 原因 |
|---|---|
| `火山 TTS 需要 API Key` | 没导出 `VOLC_API_KEY` |
| HTTP 401 | key 无效或服务未开通；重试无用 |
| HTTP 403 | 多为**音色 ID 写错/不存在**（先拿官方音色表逐字核对），少数是 key 无该服务权限；重试无用 |
| 拿到音频但 `words` 为空 | 对齐事件判断写错（见上面第 1 点），或没传 `enable_subtitle` |
| 语速比预期快 | `--speed` 是绝对倍率；lines.json 里若还写了 `rate`，两者相乘 |
| 某句音频明显偏长 | 尾部静音，用 `spk_end` 而不是 `end` |
