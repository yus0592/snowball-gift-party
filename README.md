# 聖誕禮物大亂鬥

網頁派對遊戲，支援 2～16 位玩家。聖誕老人會自動出題、倒數、結算、叫號和揭曉。

## GitHub Pages 部署

1. 解壓 ZIP，把裡面的全部檔案上傳到 GitHub 儲存庫的根目錄。確認 `index.html` 直接位在根目錄。
2. 打開儲存庫的 **Settings → Pages**。在 **Source** 選 **Deploy from a branch**，指定 **main** 和 **/ (root)**，然後按 **Save**。
3. 部署完成後，開啟 Pages 顯示的 HTTPS 網址。建議先用同一個 Wi-Fi 上的兩台裝置開房與加入，確認彼此能看到。

[GitHub Pages 官方部署說明](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## 開一場

1. 開房者填暱稱和匿名提示，按「建立房間」。其他玩家掃 QR Code 或輸入六碼房間代碼。
2. 每個人把畫面上的編號貼到自己帶來的禮物上。全員登記後，開房者按「全員到齊，開始遊戲」。
3. 先玩三場雪球打靶與三關雪花記憶。雪花記憶依序點回 4、6、8 格，點錯會鎖定該關成績。每場勝者拿 3 分，兩方都有得分時平手各拿 1 分。單挑達標拿 2 分：打靶命中 6 次，記憶關答對 3、5 或 7 格。
4. 每場從個人時事 20 題和小組時事 20 題合併的題庫中隨機抽 10 題，同一場不重複，兩類題數依抽題結果而定。小組 PK 自動分成麋鹿隊、雪人隊，每題比較兩隊答對比例，勝隊每位成員加 2 分。有答對的平手兩隊各加 1 分。時事題結束後接默契投票、秘密任務和命運翻牌，再依總分排序選禮，同分抽籤。
5. 每人挑一份，逾時由遊戲代選。揭曉後，每位玩家都能下載「禮物編號／送禮人／收禮人」CSV。

首頁也有「試玩流程」，可以單人玩，並用「試玩快轉」逐步預覽環節。

雪球的出靶間隔為 1.02、0.84、0.63 秒。部署新版後，請所有玩家重新整理再開房。

## 連線與現場使用

- GitHub Pages 提供靜態網頁。多人房間透過 PeerJS 公共配對服務和瀏覽器 WebRTC 同步，QR Code 在瀏覽器內產生。無需設定帳號、API 金鑰或自行架設伺服器。
- 整場請讓開房者的分頁保持開啟、裝置避免休眠。重新整理或關閉開房分頁會結束該房間。一般玩家斷線時，可在原分頁用同一房間代碼重新加入。
- 若無法加入，先讓大家改用同一個 Wi-Fi，或改用允許 WebRTC 的網路。部分公司網路或 Wi-Fi 的隔離設定可能阻擋點對點連線。建議活動前用現場網路試連。
- 玩家畫面會顯示本人的秘密任務。若使用電視，可以在大廳投影 QR Code，開始後切回個人畫面。

[PeerJS 文件](https://peerjs.com/client/getting-started)

## 2026 年台灣時事題來源

- [台灣燈會開幕與大遊行｜交通部](https://www.motc.gov.tw/ch/app/news_list/view?id=14&module=news&serno=5f5adeac-5e6f-4b92-8c4f-07fbb28ef72f)
- [台灣燈會展期｜交通部](https://www.motc.gov.tw/ch/app/data/view?id=14&module=news&serno=8b9c0e5b-bbe8-4e74-9131-c9c54153c4b8)
- [世界棒球經典賽台灣隊賽程｜高雄市政府](https://kcginfo.kcg.gov.tw/News_Content.aspx?n=C527413F7300192A&s=1B1813972D154CEE&sms=114AAE178CD95D4C)
- [世界棒球經典賽分組戰績｜MLB](https://www.mlb.com/world-baseball-classic/2026-standings)
- [第 37 屆金曲獎得獎名單｜中央社](https://www.cna.com.tw/news/amov/202606275004.aspx)
- [台北國際書展展期與主題國｜新北市政府](https://www.shulin.ntpc.gov.tw/home.jsp?act=be4f48068b2b0031&dataserno=68a075f9ce3c4929e2b76ab602fb94b4&id=b60bde836f1c4ca5)
- [台北國際電腦展展覽資訊｜COMPUTEX](https://www.computextaipei.com.tw/en/menu/A546BFC6C2E2ED34D0636733C6861689/info.html)
- [台灣國際熱氣球嘉年華｜交通部觀光署](https://media.taiwan.net.tw/zh-tw/portal/travel/details/event_376540000a_006269)
- [宜蘭童玩節活動資訊｜宜蘭縣政府](https://travel.yilan.gov.tw/zh-tw/event/237/)
- [宜蘭童玩節開幕｜宜蘭縣政府](https://travel.yilan.gov.tw/zh-tw/news/295/)
- [台灣設計展｜經濟部產業發展署](https://www.ida.gov.tw/ctlr?PRO=news.NewsView&id=43380)
- [台灣設計展場域及日期｜桃園市政府](https://ws.tycg.gov.tw/Download.ashx?n=6ZmE5Lu2MS0yMDI2IOWPsOeBo%2BioreioiOWxleWcqOahg%2BWckuaLm%2BWLn%2Bi%2BpuazlS5wZGY%3D&u=LzAwMS9VcGxvYWQvODQvcmVsZmlsZS8xMTAxMi8xNjM0ODc1L2RmYTU0NjMwLWM1MGEtNDYxZC1iMzNhLTRiYTBiOGQ0ODViNi5wZGY%3D#page=2)
- [澎湖海上花火節｜澎湖縣政府](https://www.penghu.gov.tw/Tourism/home.jsp?act=view&dataserno=11505060001&id=81)
- [福隆國際沙雕藝術季｜東北角管理處](https://events.necoast-nsa.gov.tw/fulong26/index.html)
- [福隆沙雕活動地點｜交通部觀光署](https://media.taiwan.net.tw/zh-tw/portal/travel/details/event_a15010000h_081893)
