# 素材：真实影像从哪来

默认顺序是**先取现成影像，再考虑自绘**。让模型凭空画"1940 年的骑兵"只会得到假档案，历史与知识类片子最忌讳这个。

```
pvk bili --query "关键词"            # 先搜，看有没有可用的正片
pvk bili BV1xxxxxxxxx --out work/clips/a.mp4 --max-h 480
pvk frames work/clips/a.mp4 --crop 500:330:140:60 --start 310 --dur 12 --rate 25 --out work/clips/A
pvk sheet work/clips/A --cols 6 --every 20      # 接触表，挑镜头用，别逐帧翻
pvk fetch <url> --list                          # 通用站点：先探清晰度再下载
pvk fetch <url> --out work/clips/b.mp4 --max-h 1080 --cookies cookies.txt
```

## 清晰度天花板（先认清，再省两小时）

| 站点 | 匿名 | 登录 | 备注 |
|---|---|---|---|
| B 站 | **480p**（640×480 / 852×480，avc） | 1080p | 走 `pvk bili`，不要用 `pvk fetch` |
| 抖音 | 拿不到 | 也要签名 | 见下 |
| YouTube 等 | 按站点 | cookies 可提 | `pvk fetch` 直接可用 |

**B 站为什么不走 yt-dlp 网页版**：`yt-dlp "bilibili.com/video/BV..."` 在这类机房 IP 上直接回 `HTTP 412 Precondition Failed`（IP 风控），加 UA 也没用。稳定路线是 web 接口：

1. `x/player/pagelist?bvid=` → 拿 `cid`（多分 P 时按序号取）
2. `x/player/playurl?bvid=&cid=&fnval=4048&fnver=0&fourk=1` → `dash.video[]`
3. 只挑 `codecs` 以 `avc` 开头的（HEVC/AV1 在 ffmpeg/PIL 链路里容易吃瘪），按 `id` 贴近目标清晰度、`bandwidth` 取高
4. `baseUrl` 交给 yt-dlp，带 `Referer: https://www.bilibili.com/` 和浏览器 UA

`fnval=16` 只回 480p 档；`fnval=4048` 才带上 1080/4K，但**没 `SESSDATA` 一样回 480**。cookie 里 `buvid3/buvid4` 是必需的，`SESSDATA` 才决定清晰度上限。

**抖音是死路，别再试**：`yt-dlp` 报 `Fresh cookies (not necessarily logged in) are needed`；首页 cookie jar 抓不到有效值；`ttwid.bytedance.com/ttwid/union/register/` 能拿 ttwid，但 `aweme/v1/web/aweme/detail/` 对 `iesdouyin.com` 与 `douyin.com` 一律 **403**（缺 `msToken` / `X-Bogus` 签名）。分享页 `_ROUTER_DATA` 里只有 `loaderData` 的 ua/webId，没有 `play_addr`。要抖音素材只能人工导出。

## 电视台片源怎么用

纪录片、卫视播出带的画面上通常压了四样东西：角标台标、竖排栏目名、右下二维码、底部字幕条。**全宽裁切躲不开全部**，所以别做"整幅档案胶片带"，改做**档案照片卡**：

1. `--crop` 先切出主体（如 500×330），把台标和项目名切在画面外
2. 二维码常和字幕条同一角落，裁完还在 → 底部 110px 做强渐变压黑，右下角压一块深色角标（`1940 ARCHIVE / 日本随军摄影`）盖住
3. 去色偏冷、拉一点 S 曲线，让扫描件质感统一
4. 字全部由场景层叠，不烘进图片（缩放会把字放大成糊的）

`pvk frames` 出来的每帧都带同样的包装，所以**先确认一帧的裁切框，再整段抽**，别抽完再逐张修。

## 历史照片

平台原生图搜能直接拿到比纪录片截图更清楚的肖像与遗址照（如傅作义戎装 562×750、五原烈士纪念碑 550×371）。搜到就 `curl` 原图存 `src/`，别用截图再放大。用完记下出处，片尾资料来源要用。

## 入片的三条硬规矩

- **来源写在画面上。** 每张档案影像配一行小字（"日本随军摄影 1940"），不配就是耍流氓。
- **生成的东西不许冒充档案。** 需要补画面就自绘图解（地图、箭头、版面），别用生成模型产出"历史照片"。
- **同一支片子只用一套素材质感。** 480p 电视带 + 高清肖像混用，就把电视带压暗、加颗粒、统一冷调，否则一眼看出拼贴。

对外发布请自行确认素材授权；内部或个人存档用，标注来源即可。
