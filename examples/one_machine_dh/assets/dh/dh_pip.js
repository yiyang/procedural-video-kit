// ==== DH_PIP_BEGIN ====
(function () {
  const META = {"size": [1248, 1664], "box": {"x": 520, "y": 754, "w": 306, "h": 292}, "mouths": {"micro": {"file": "micro.png", "x": 520, "y": 754, "w": 306, "h": 292}, "half": {"file": "half.png", "x": 520, "y": 754, "w": 306, "h": 292}, "wide": {"file": "wide.png", "x": 520, "y": 754, "w": 306, "h": 292}, "round": {"file": "round.png", "x": 520, "y": 754, "w": 306, "h": 292}, "mid": {"file": "mid.png", "x": 520, "y": 754, "w": 306, "h": 292}, "flat": {"file": "flat.png", "x": 520, "y": 754, "w": 306, "h": 292}, "smile": {"file": "smile.png", "x": 520, "y": 754, "w": 306, "h": 292}, "round_small": {"file": "round_small.png", "x": 520, "y": 754, "w": 306, "h": 292}, "smile_open": {"file": "smile_open.png", "x": 520, "y": 754, "w": 306, "h": 292}}, "exprs": {"brow_raise": {"file": "brow_raise.png", "x": 480, "y": 600, "w": 447, "h": 200}, "eyes_closed": {"file": "eyes_closed.png", "x": 539, "y": 675, "w": 255, "h": 86}, "eyes_half": {"file": "eyes_half.png", "x": 539, "y": 675, "w": 255, "h": 86}}};
  const FRAMES = [[["closed", 1.0]], [["closed", 1.0]], [["closed", 0.9996]], [["closed", 0.9392], ["smile", 0.0608]], [["closed", 0.7978], ["smile", 0.2022]], [["closed", 0.6076], ["smile", 0.3924]], [["closed", 0.4006], ["smile", 0.5994]], [["closed", 0.209], ["smile", 0.791]], [["closed", 0.0651], ["smile", 0.9349]], [["smile", 0.9992]], [["smile", 1.0]], [["smile", 1.0]], [["smile", 1.0]], [["smile", 0.9984]], [["smile", 0.8047], ["smile_open", 0.1953]], [["smile", 0.4345], ["smile_open", 0.5655]], [["half", 0.0085], ["smile", 0.4309], ["smile_open", 0.5607]], [["half", 0.2346], ["smile", 0.3326], ["smile_open", 0.4328]], [["half", 0.6117], ["smile", 0.1688], ["smile_open", 0.2196]], [["half", 0.9277], ["smile", 0.0314], ["smile_open", 0.0409]], [["micro", 0.0723], ["half", 0.8605], ["smile", 0.0292], ["smile_open", 0.0379]], [["micro", 0.3883], ["half", 0.5674], ["smile", 0.0192], ["smile_open", 0.025]], [["micro", 0.7654], ["half", 0.2176], ["smile", 0.0074], ["smile_open", 0.0096]], [["micro", 0.9915], ["half", 0.0079]], [["micro", 0.8824], ["half", 0.007], ["flat", 0.1101]], [["micro", 0.5453], ["half", 0.0043], ["flat", 0.4501]], [["micro", 0.1812], ["flat", 0.8172]], [["micro", 0.1811], ["flat", 0.8164]], [["micro", 0.1468], ["mid", 0.1903], ["flat", 0.6617]], [["micro", 0.0799], ["mid", 0.5593], ["flat", 0.3602]], [["micro", 0.0188], ["mid", 0.896], ["flat", 0.085]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 0.999]], [["closed", 0.1903], ["mid", 0.8097]], [["closed", 0.1876], ["mid", 0.7981], ["flat", 0.0143]], [["closed", 0.1415], ["mid", 0.602], ["flat", 0.2565]], [["closed", 0.0693], ["mid", 0.2948], ["flat", 0.636]], [["closed", 0.0113], ["mid", 0.0479], ["flat", 0.9408]], [["flat", 1.0]], [["round_small", 0.108], ["flat", 0.892]], [["round_small", 0.447], ["flat", 0.553]], [["round_small", 0.8147], ["flat", 0.1853]], [["micro", 0.0377], ["round_small", 0.784], ["flat", 0.1783]], [["micro", 0.3193], ["round_small", 0.5545], ["flat", 0.1261]], [["micro", 0.7011], ["round_small", 0.2436], ["flat", 0.0554]], [["micro", 0.6993], ["half", 0.0025], ["round_small", 0.243], ["flat", 0.0553]], [["micro", 0.5587], ["half", 0.203], ["round_small", 0.1941], ["flat", 0.0441]], [["micro", 0.2981], ["half", 0.5748], ["round_small", 0.1036], ["flat", 0.0236]], [["micro", 0.066], ["half", 0.9058], ["round_small", 0.0229], ["flat", 0.0052]], [["closed", 0.106], ["micro", 0.059], ["half", 0.8098], ["round_small", 0.0205], ["flat", 0.0047]], [["closed", 0.4439], ["micro", 0.0367], ["half", 0.5038], ["round_small", 0.0128], ["flat", 0.0029]], [["closed", 0.8122], ["micro", 0.0124], ["half", 0.1701], ["round_small", 0.0043]], [["closed", 0.8044], ["micro", 0.0123], ["half", 0.1685], ["round_small", 0.0043], ["smile", 0.0096]], [["closed", 0.7303], ["micro", 0.0112], ["half", 0.1529], ["round_small", 0.0039], ["smile", 0.1008]], [["closed", 0.5992], ["micro", 0.0091], ["half", 0.1255], ["round_small", 0.0032], ["smile", 0.2622]], [["closed", 0.4372], ["micro", 0.0067], ["half", 0.0916], ["round_small", 0.0023], ["smile", 0.4617]], [["closed", 0.2704], ["micro", 0.0041], ["half", 0.0566], ["smile", 0.6671]], [["closed", 0.1249], ["half", 0.0262], ["smile", 0.8462]], [["closed", 0.0268], ["half", 0.0056], ["smile", 0.967]], [["closed", 0.0233], ["half", 0.0049], ["smile", 0.8422], ["smile_open", 0.1291]], [["closed", 0.014], ["half", 0.0029], ["smile", 0.5047], ["smile_open", 0.4781]], [["closed", 0.0043], ["smile", 0.1557], ["smile_open", 0.839]], [["closed", 0.0036], ["flat", 0.1633], ["smile", 0.1302], ["smile_open", 0.702]], [["closed", 0.002], ["flat", 0.525], ["smile", 0.0739], ["smile_open", 0.3986]], [["flat", 0.8731], ["smile", 0.0198], ["smile_open", 0.1065]], [["flat", 1.0]], [["flat", 1.0]], [["mid", 0.1184], ["flat", 0.8816]], [["mid", 0.4625], ["flat", 0.5375]], [["mid", 0.827], ["flat", 0.173]], [["mid", 0.9999]], [["mid", 1.0]], [["micro", 0.0037], ["mid", 0.9963]], [["micro", 0.2108], ["mid", 0.7892]], [["micro", 0.584], ["mid", 0.416]], [["micro", 0.9115], ["mid", 0.0885]], [["micro", 1.0]], [["micro", 1.0]], [["micro", 1.0]], [["micro", 1.0]], [["closed", 0.1424], ["micro", 0.8576]], [["closed", 0.1421], ["micro", 0.8554], ["mid", 0.0025]], [["closed", 0.1135], ["micro", 0.6835], ["mid", 0.203]], [["closed", 0.1135], ["micro", 0.6835], ["mid", 0.203]], [["closed", 0.2626], ["micro", 0.5686], ["mid", 0.1689]], [["closed", 0.2605], ["micro", 0.5641], ["mid", 0.1675], ["flat", 0.0079]], [["closed", 0.2017], ["micro", 0.4367], ["mid", 0.1297], ["flat", 0.2319]], [["closed", 0.1028], ["micro", 0.2225], ["mid", 0.0661], ["flat", 0.6086]], [["closed", 0.1822], ["micro", 0.2028], ["mid", 0.0602], ["flat", 0.5547]], [["closed", 0.476], ["micro", 0.13], ["mid", 0.0386], ["flat", 0.3554]], [["closed", 0.4156], ["micro", 0.1135], ["mid", 0.1606], ["flat", 0.3103]], [["closed", 0.2499], ["micro", 0.0682], ["mid", 0.4953], ["flat", 0.1866]], [["closed", 0.0777], ["micro", 0.0212], ["mid", 0.843], ["flat", 0.0581]], [["closed", 0.0917], ["micro", 0.0209], ["mid", 0.8302], ["flat", 0.0572]], [["closed", 0.3169], ["micro", 0.0157], ["mid", 0.6244], ["flat", 0.043]], [["closed", 0.667], ["micro", 0.0077], ["mid", 0.3043], ["flat", 0.021]], [["closed", 0.9469], ["mid", 0.0486], ["flat", 0.0033]], [["closed", 1.0]], [["closed", 1.0]], [["closed", 0.8731], ["flat", 0.1269]], [["closed", 0.525], ["flat", 0.475]], [["closed", 0.1633], ["flat", 0.8367]], [["closed", 0.1578], ["mid", 0.0339], ["flat", 0.8083]], [["closed", 0.1126], ["mid", 0.3106], ["flat", 0.5768]], [["closed", 0.0503], ["mid", 0.6924], ["flat", 0.2574]], [["closed", 0.0053], ["mid", 0.9673], ["flat", 0.0273]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 0.9661], ["round_small", 0.0339]], [["mid", 0.6894], ["round_small", 0.3106]], [["mid", 0.3076], ["round_small", 0.6924]], [["mid", 0.0327], ["round_small", 0.9673]], [["micro", 0.0327], ["mid", 0.0316], ["round_small", 0.9357]], [["micro", 0.3076], ["mid", 0.0226], ["round_small", 0.6697]], [["micro", 0.6894], ["mid", 0.0101], ["round_small", 0.3004]], [["micro", 0.9661], ["round_small", 0.0328]], [["micro", 0.9322], ["round_small", 0.0316], ["flat", 0.0351]], [["micro", 0.6633], ["round_small", 0.0225], ["flat", 0.3135]], [["micro", 0.2944], ["round_small", 0.01], ["flat", 0.6953]], [["micro", 0.0304], ["flat", 0.9685]], [["closed", 0.0339], ["micro", 0.0294], ["flat", 0.9357]], [["closed", 0.3106], ["micro", 0.021], ["flat", 0.6677]], [["closed", 0.2972], ["micro", 0.0201], ["flat", 0.682]], [["closed", 0.2077], ["micro", 0.014], ["flat", 0.7778]], [["closed", 0.0893], ["micro", 0.006], ["flat", 0.9045]], [["closed", 0.0077], ["flat", 0.9918]], [["closed", 0.0974], ["flat", 0.9021]], [["closed", 0.4235], ["flat", 0.5762]], [["closed", 0.7934], ["flat", 0.2065]], [["closed", 0.7879], ["flat", 0.205], ["smile", 0.0069]], [["closed", 0.72], ["flat", 0.1874], ["smile", 0.0925]], [["closed", 0.5947], ["flat", 0.1548], ["smile", 0.2504]], [["closed", 0.4376], ["flat", 0.1139], ["smile", 0.4484]], [["closed", 0.2742], ["flat", 0.0714], ["smile", 0.6544]], [["closed", 0.13], ["flat", 0.0338], ["smile", 0.8362]], [["closed", 0.0304], ["flat", 0.0079], ["smile", 0.9617]], [["smile", 1.0]], [["smile", 1.0]], [["smile", 1.0]], [["closed", 0.0383], ["smile", 0.9617]], [["closed", 0.0383], ["smile", 0.9612]], [["closed", 0.0313], ["mid", 0.1828], ["smile", 0.7859]], [["closed", 0.0303], ["half", 0.0327], ["mid", 0.1768], ["smile", 0.7602]], [["closed", 0.0217], ["half", 0.3076], ["mid", 0.1266], ["smile", 0.5441]], [["closed", 0.0097], ["half", 0.6894], ["mid", 0.0568], ["smile", 0.2441]], [["half", 0.9661], ["mid", 0.0062], ["smile", 0.0266]], [["half", 0.8824], ["mid", 0.0923], ["smile", 0.0243]], [["half", 0.5672], ["mid", 0.4165], ["smile", 0.0156]], [["half", 0.2062], ["mid", 0.7879], ["smile", 0.0057]], [["half", 0.004], ["mid", 0.9959]], [["mid", 1.0]], [["mid", 0.9], ["round", 0.1]], [["mid", 0.5655], ["round", 0.4345]], [["mid", 0.1953], ["round", 0.8047]], [["round", 0.9984]], [["round", 1.0]], [["round", 0.892], ["flat", 0.108]], [["round", 0.553], ["flat", 0.447]], [["round", 0.1853], ["flat", 0.8147]], [["flat", 0.9994]], [["flat", 1.0]], [["closed", 0.1226], ["flat", 0.8774]], [["closed", 0.4688], ["flat", 0.5312]], [["closed", 0.8319], ["flat", 0.1681]], [["closed", 1.0]], [["closed", 1.0]], [["closed", 1.0]], [["closed", 0.9439], ["half", 0.0561]], [["closed", 0.642], ["half", 0.358]], [["closed", 0.262], ["half", 0.738]], [["closed", 0.016], ["half", 0.984]], [["half", 1.0]], [["half", 1.0]], [["half", 1.0]], [["half", 1.0]], [["half", 1.0]], [["micro", 0.0029], ["half", 0.9971]], [["micro", 0.2056], ["half", 0.7944]], [["micro", 0.5778], ["half", 0.4222]], [["micro", 0.9077], ["half", 0.0923]], [["micro", 0.877], ["half", 0.123]], [["micro", 0.6258], ["half", 0.3742]], [["micro", 0.2793], ["half", 0.7207]], [["micro", 0.2438], ["half", 0.6293], ["mid", 0.1269]], [["micro", 0.1466], ["half", 0.3784], ["mid", 0.475]], [["micro", 0.0456], ["half", 0.1177], ["mid", 0.8367]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["closed", 0.0561], ["mid", 0.9439]], [["closed", 0.358], ["mid", 0.642]], [["closed", 0.738], ["mid", 0.262]], [["closed", 0.7364], ["mid", 0.2615], ["smile", 0.0021]], [["closed", 0.684], ["mid", 0.2429], ["smile", 0.0732]], [["closed", 0.5744], ["mid", 0.204], ["smile", 0.2216]], [["closed", 0.4314], ["mid", 0.1532], ["smile", 0.4154]], [["closed", 0.2788], ["mid", 0.099], ["smile", 0.6222]], [["closed", 0.1402], ["mid", 0.0498], ["smile", 0.81]], [["closed", 0.0393], ["mid", 0.014], ["smile", 0.9467]], [["closed", 0.0368], ["mid", 0.0131], ["smile", 0.8861], ["smile_open", 0.064]], [["closed", 0.0247], ["mid", 0.0088], ["smile", 0.5935], ["smile_open", 0.3731]], [["closed", 0.0098], ["mid", 0.0035], ["smile", 0.235], ["smile_open", 0.7518]], [["closed", 0.0089], ["mid", 0.0032], ["flat", 0.0904], ["smile", 0.2137], ["smile_open", 0.6838]], [["closed", 0.0057], ["mid", 0.002], ["flat", 0.4191], ["smile", 0.1365], ["smile_open", 0.4367]], [["closed", 0.002], ["flat", 0.7918], ["smile", 0.0489], ["smile_open", 0.1565]], [["flat", 0.9967], ["smile_open", 0.0025]], [["flat", 1.0]], [["flat", 1.0]], [["flat", 1.0]], [["flat", 1.0]], [["closed", 0.1633], ["flat", 0.8367]], [["closed", 0.1623], ["half", 0.0067], ["flat", 0.8311]], [["closed", 0.1263], ["half", 0.2266], ["flat", 0.6471]], [["closed", 0.0649], ["half", 0.6025], ["flat", 0.3326]], [["closed", 0.0127], ["half", 0.9224], ["flat", 0.0649]], [["half", 1.0]], [["half", 1.0]], [["half", 1.0]], [["half", 1.0]], [["half", 0.9439], ["flat", 0.0561]], [["half", 0.642], ["flat", 0.358]], [["half", 0.262], ["flat", 0.738]], [["micro", 0.0866], ["half", 0.2393], ["flat", 0.674]], [["micro", 0.4129], ["half", 0.1538], ["flat", 0.4333]], [["micro", 0.4116], ["half", 0.1533], ["flat", 0.4351]], [["micro", 0.3269], ["half", 0.1218], ["flat", 0.5512]], [["micro", 0.173], ["half", 0.0645], ["flat", 0.7625]], [["micro", 0.0373], ["half", 0.0139], ["flat", 0.9488]], [["flat", 1.0]], [["flat", 1.0]], [["mid", 0.1248], ["flat", 0.8752]], [["mid", 0.4719], ["flat", 0.5281]], [["mid", 0.8343], ["flat", 0.1657]], [["mid", 1.0]], [["mid", 1.0]], [["closed", 0.0592], ["mid", 0.9408]], [["closed", 0.364], ["mid", 0.636]], [["closed", 0.7435], ["mid", 0.2565]], [["closed", 0.9857], ["mid", 0.0143]], [["closed", 1.0]], [["closed", 1.0]], [["closed", 1.0]], [["closed", 0.8343], ["mid", 0.1657]], [["closed", 0.4719], ["mid", 0.5281]], [["closed", 0.1248], ["mid", 0.8752]], [["mid", 1.0]], [["closed", 0.0029], ["mid", 0.9971]], [["closed", 0.2056], ["mid", 0.7944]], [["closed", 0.2015], ["mid", 0.7985]], [["closed", 0.1494], ["mid", 0.8506]], [["closed", 0.0711], ["mid", 0.9289]], [["closed", 0.0103], ["mid", 0.9897]], [["closed", 0.01], ["mid", 0.9586], ["flat", 0.0315]], [["closed", 0.0072], ["mid", 0.6881], ["flat", 0.3047]], [["closed", 0.0032], ["mid", 0.3103], ["flat", 0.6865]], [["mid", 0.0348], ["flat", 0.9649]], [["closed", 0.1272], ["mid", 0.0303], ["flat", 0.8424]], [["closed", 0.1272], ["mid", 0.031], ["flat", 0.8419]], [["closed", 0.1037], ["mid", 0.21], ["flat", 0.6863]], [["closed", 0.1015], ["micro", 0.0206], ["mid", 0.2057], ["flat", 0.6722]], [["closed", 0.075], ["micro", 0.2761], ["mid", 0.152], ["flat", 0.4969]], [["closed", 0.0356], ["micro", 0.657], ["mid", 0.072], ["flat", 0.2354]], [["closed", 0.005], ["micro", 0.9514], ["mid", 0.0102], ["flat", 0.0334]], [["micro", 1.0]], [["micro", 1.0]], [["micro", 1.0]], [["micro", 0.988], ["half", 0.012]], [["micro", 0.7518], ["half", 0.2482]], [["micro", 0.3731], ["half", 0.6269]], [["micro", 0.064], ["half", 0.936]], [["micro", 0.0584], ["half", 0.8549], ["round_small", 0.0866]], [["micro", 0.0376], ["half", 0.5495], ["round_small", 0.4129]], [["micro", 0.0137], ["half", 0.1997], ["round_small", 0.7866]], [["half", 0.0039], ["round_small", 0.9959]], [["round_small", 1.0]], [["round_small", 1.0]], [["closed", 0.0029], ["round_small", 0.9971]], [["closed", 0.2056], ["round_small", 0.7944]], [["closed", 0.5778], ["round_small", 0.4222]], [["closed", 0.9077], ["round_small", 0.0923]], [["closed", 0.8795], ["round_small", 0.0894], ["smile", 0.0311]], [["closed", 0.7715], ["round_small", 0.0784], ["smile", 0.15]], [["closed", 0.6098], ["round_small", 0.062], ["smile", 0.3282]], [["closed", 0.4236], ["round_small", 0.0431], ["smile", 0.5333]], [["closed", 0.2421], ["round_small", 0.0246], ["smile", 0.7333]], [["closed", 0.0944], ["round_small", 0.0096], ["smile", 0.896]], [["closed", 0.0939], ["round_small", 0.0095], ["smile", 0.8915], ["smile_open", 0.0051]], [["closed", 0.0738], ["round_small", 0.0075], ["smile", 0.7001], ["smile_open", 0.2186]], [["closed", 0.0384], ["round_small", 0.0039], ["smile", 0.3644], ["smile_open", 0.5933]], [["closed", 0.0378], ["round_small", 0.0038], ["flat", 0.0152], ["smile", 0.3589], ["smile_open", 0.5843]], [["closed", 0.0284], ["round_small", 0.0029], ["flat", 0.2593], ["smile", 0.27], ["smile_open", 0.4395]], [["closed", 0.0139], ["flat", 0.639], ["smile", 0.1316], ["smile_open", 0.2142]], [["closed", 0.0022], ["flat", 0.9424], ["smile", 0.021], ["smile_open", 0.0342]], [["flat", 1.0]], [["flat", 1.0]], [["flat", 1.0]], [["flat", 1.0]], [["round_small", 0.0472], ["flat", 0.9528]], [["round_small", 0.34], ["flat", 0.66]], [["round_small", 0.7211], ["flat", 0.2789]], [["round_small", 0.9784], ["flat", 0.0216]], [["half", 0.0689], ["round_small", 0.9109], ["flat", 0.0201]], [["half", 0.3822], ["round_small", 0.6044], ["flat", 0.0134]], [["half", 0.76], ["round_small", 0.2348], ["flat", 0.0052]], [["half", 0.9902], ["round_small", 0.0096]], [["half", 0.8969], ["mid", 0.0942], ["round_small", 0.0087]], [["half", 0.5691], ["mid", 0.4252], ["round_small", 0.0055]], [["half", 0.201], ["mid", 0.797]], [["half", 0.0025], ["mid", 0.9975]], [["half", 0.0023], ["mid", 0.9416], ["round", 0.0561]], [["mid", 0.6404], ["round", 0.358]], [["mid", 0.2614], ["round", 0.738]], [["mid", 0.016], ["round", 0.984]], [["round", 1.0]], [["round", 1.0]], [["half", 0.0866], ["round", 0.9134]], [["half", 0.4129], ["round", 0.5871]], [["half", 0.7866], ["round", 0.2134]], [["half", 0.9959], ["round", 0.0041]], [["half", 1.0]], [["half", 1.0]], [["closed", 0.1226], ["half", 0.8774]], [["closed", 0.4688], ["half", 0.5312]], [["closed", 0.8319], ["half", 0.1681]], [["closed", 1.0]], [["closed", 1.0]], [["closed", 0.9967], ["mid", 0.0033]], [["closed", 0.7918], ["mid", 0.2082]], [["closed", 0.4191], ["mid", 0.5809]], [["closed", 0.0904], ["mid", 0.9096]], [["closed", 0.0901], ["mid", 0.907], ["flat", 0.0029]], [["closed", 0.0718], ["mid", 0.7226], ["flat", 0.2056]], [["closed", 0.0382], ["mid", 0.384], ["flat", 0.5778]], [["closed", 0.0083], ["mid", 0.0839], ["flat", 0.9077]], [["flat", 1.0]], [["mid", 0.1248], ["flat", 0.8752]], [["mid", 0.4719], ["flat", 0.5281]], [["mid", 0.8343], ["flat", 0.1657]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 0.8319], ["flat", 0.1681]], [["mid", 0.4688], ["flat", 0.5312]], [["mid", 0.1226], ["flat", 0.8774]], [["micro", 0.0152], ["mid", 0.1208], ["flat", 0.8641]], [["micro", 0.2593], ["mid", 0.0908], ["flat", 0.6499]], [["micro", 0.639], ["mid", 0.0443], ["flat", 0.3168]], [["micro", 0.9424], ["mid", 0.0071], ["flat", 0.0505]], [["micro", 0.8836], ["mid", 0.0066], ["round", 0.0624], ["flat", 0.0474]], [["micro", 0.5936], ["mid", 0.0044], ["round", 0.3701], ["flat", 0.0318]], [["micro", 0.2365], ["round", 0.749], ["flat", 0.0127]], [["micro", 0.012], ["round", 0.9873]], [["micro", 0.0105], ["mid", 0.1227], ["round", 0.8662]], [["micro", 0.0064], ["mid", 0.4688], ["round", 0.5245]], [["micro", 0.002], ["mid", 0.8319], ["round", 0.166]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["closed", 0.161], ["mid", 0.839]], [["closed", 0.5219], ["mid", 0.4781]], [["closed", 0.8709], ["mid", 0.1291]], [["closed", 0.8529], ["mid", 0.1264], ["smile", 0.0207]], [["closed", 0.759], ["mid", 0.1125], ["smile", 0.1285]], [["closed", 0.6095], ["mid", 0.0904], ["smile", 0.3001]], [["closed", 0.4326], ["mid", 0.0641], ["smile", 0.5033]], [["closed", 0.256], ["mid", 0.0379], ["smile", 0.706]], [["closed", 0.1079], ["mid", 0.016], ["smile", 0.8761]], [["closed", 0.1079], ["mid", 0.016], ["smile", 0.8761]], [["closed", 0.0892], ["mid", 0.0132], ["smile", 0.7246], ["smile_open", 0.173]], [["closed", 0.0499], ["mid", 0.0074], ["smile", 0.4052], ["smile_open", 0.5375]], [["closed", 0.0497], ["mid", 0.011], ["smile", 0.4037], ["smile_open", 0.5355]], [["closed", 0.0394], ["mid", 0.2166], ["smile", 0.3198], ["smile_open", 0.4242]], [["closed", 0.0208], ["mid", 0.5871], ["smile", 0.1686], ["smile_open", 0.2236]], [["closed", 0.0044], ["mid", 0.9121], ["smile", 0.0359], ["smile_open", 0.0476]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["half", 0.0904], ["mid", 0.9096]], [["half", 0.4191], ["mid", 0.5809]], [["half", 0.7918], ["mid", 0.2082]], [["half", 0.9967], ["mid", 0.0033]], [["half", 1.0]], [["half", 1.0]], [["closed", 0.0339], ["half", 0.9661]], [["closed", 0.3106], ["half", 0.6894]], [["closed", 0.6924], ["half", 0.3076]], [["closed", 0.9673], ["half", 0.0327]], [["closed", 1.0]], [["closed", 1.0]], [["closed", 1.0]], [["closed", 1.0]], [["closed", 0.8367], ["flat", 0.1633]], [["closed", 0.475], ["flat", 0.525]], [["closed", 0.1269], ["flat", 0.8731]], [["flat", 1.0]], [["mid", 0.0152], ["flat", 0.9848]], [["mid", 0.2593], ["flat", 0.7407]], [["mid", 0.639], ["flat", 0.361]], [["mid", 0.9424], ["flat", 0.0576]], [["mid", 1.0]], [["half", 0.0135], ["mid", 0.9865]], [["half", 0.2537], ["mid", 0.7463]], [["half", 0.6329], ["mid", 0.3671]], [["half", 0.9392], ["mid", 0.0608]], [["half", 0.925], ["mid", 0.075]], [["half", 0.6957], ["mid", 0.3043]], [["half", 0.3391], ["mid", 0.6609]], [["half", 0.0541], ["mid", 0.9459]], [["mid", 1.0]], [["half", 0.0866], ["mid", 0.9134]], [["half", 0.4129], ["mid", 0.5871]], [["half", 0.7866], ["mid", 0.2134]], [["half", 0.9959], ["mid", 0.0041]], [["half", 0.8563], ["mid", 0.0035], ["flat", 0.1402]], [["half", 0.5042], ["mid", 0.0021], ["flat", 0.4938]], [["half", 0.1487], ["flat", 0.8507]], [["half", 0.1481], ["round_small", 0.0037], ["flat", 0.8476]], [["half", 0.1173], ["round_small", 0.2108], ["flat", 0.6714]], [["half", 0.0618], ["round_small", 0.584], ["flat", 0.3539]], [["half", 0.0132], ["round_small", 0.9115], ["flat", 0.0753]], [["half", 0.0129], ["round_small", 0.8909], ["flat", 0.0962]], [["half", 0.0095], ["round_small", 0.6547], ["flat", 0.3358]], [["half", 0.0044], ["round_small", 0.3072], ["flat", 0.6883]], [["round_small", 0.0417], ["flat", 0.9577]], [["mid", 0.0135], ["round_small", 0.0411], ["flat", 0.9447]], [["mid", 0.2537], ["round_small", 0.0311], ["flat", 0.7147]], [["mid", 0.6329], ["round_small", 0.0153], ["flat", 0.3515]], [["mid", 0.9393], ["round_small", 0.0025], ["flat", 0.0582]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["mid", 1.0]], [["closed", 0.1586], ["mid", 0.8414]], [["closed", 0.5187], ["mid", 0.4813]], [["closed", 0.8687], ["mid", 0.1313]], [["closed", 1.0]], [["closed", 0.9772], ["smile", 0.0228]], [["closed", 0.8668], ["smile", 0.1332]], [["closed", 0.6937], ["smile", 0.3063]], [["closed", 0.49], ["smile", 0.51]], [["closed", 0.2878], ["smile", 0.7122]], [["closed", 0.1194], ["smile", 0.8806]], [["closed", 0.0167], ["smile", 0.9833]], [["smile", 1.0]], [["smile", 1.0]]];
  const BLINKS = [2.21, 5.42, 8.64, 15.66, 19.1];
  const NODS = [0.698, 2.624, 5.838, 9.052, 12.695, 16.076];
  const BROWS = [0.698, 2.624, 5.838, 9.052, 12.695, 16.076];
  const OPT = {"cx": 916.0, "cy": 290.0, "r": 104.0, "ring": "#ffcf82", "ringW": 3, "crop": [297.0, 307.0, 760.0], "shadow": true, "on": true};
  const FPS0 = 24, BLINK_D = 0.16, BLINK_RAMP = 0.05;
  const ASSETS = "assets/dh/";

  function im(p) { const i = new Image(); i.src = p; return i; }
  const BASE = im(ASSETS + "base.png");
  const MOUTHS = {};
  for (const k in META.mouths) MOUTHS[k] = im(ASSETS + META.mouths[k].file);
  const EYEH = im(ASSETS + META.exprs.eyes_half.file);
  const EYEC = im(ASSETS + META.exprs.eyes_closed.file);
  const BROW = im(ASSETS + META.exprs.brow_raise.file);

  function weightsAt(t) {
    const x = t * FPS0;
    const n = FRAMES.length;
    const i0 = Math.max(0, Math.min(n - 1, Math.floor(x)));
    const i1 = Math.min(n - 1, i0 + 1);
    const f = Math.max(0, Math.min(1, x - i0));
    const out = {};
    for (const it of FRAMES[i0]) out[it[0]] = (out[it[0]] || 0) + it[1] * (1 - f);
    if (f > 0.001) for (const it of FRAMES[i1]) out[it[0]] = (out[it[0]] || 0) + it[1] * f;
    return out;
  }
  function blinkC(t) {
    let a = 0;
    for (const b of BLINKS) {
      const u = t - b;
      if (u >= 0 && u < BLINK_D) a = Math.max(a, Math.min(1, u / BLINK_RAMP, (BLINK_D - u) / BLINK_RAMP));
    }
    return Math.max(0, Math.min(1, a));
  }
  function nodAt(t) {
    let v = 0;
    for (const s of NODS) {
      const u = t - s;
      if (u >= 0 && u < 0.8) v += 0.9 * Math.exp(-u * 7) * Math.sin(u * 11);
    }
    return v;
  }
  function browAt(t) {
    let a = 0;
    for (const s of BROWS) {
      const u = t - s;
      if (u >= 0 && u < 0.7) a = Math.max(a, 0.34 * Math.min(1, u / 0.06) * Math.exp(-Math.max(0, u - 0.06) * 5));
    }
    return a;
  }

  function draw(ctx, t) {
    if (!OPT.on) return;
    const cx = OPT.cx, cy = OPT.cy, r = OPT.r, cr = OPT.crop; // crop=[x0,y0,side]
    const S = 2 * r / cr[2];
    ctx.save();
    // 气泡底影
    if (OPT.shadow) {
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, r + 1.5, 0, Math.PI * 2);
      ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
      ctx.fillStyle = "#0b0b0b"; ctx.fill();
      ctx.restore();
    }
    // 圆形裁切
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
    ctx.save();
    ctx.translate(cx - r, cy - r);
    ctx.scale(S, S);
    ctx.translate(-cr[0], -cr[1]);
    // 微动：呼吸 / 侧晃 / 点头（幅度与正片一致，按源图坐标）
    const mcx = cr[0] + cr[2] * 0.5, mcy = cr[1] + cr[2] * 0.5;
    const breath = Math.sin((2 * Math.PI * t) / 5.4);
    const sway = Math.sin((2 * Math.PI * t) / 11 + 0.6);
    ctx.translate(mcx + 0.6 * sway, mcy + 0.5 * breath + nodAt(t) * 0.9);
    ctx.rotate(0.0007 * sway);
    ctx.scale(1 + 0.0012 * breath, 1 + 0.0012 * breath);
    ctx.translate(-mcx, -mcy);

    ctx.drawImage(BASE, 0, 0, META.size[0], META.size[1]);

    const ba = browAt(t);
    if (ba > 0.003) {
      ctx.globalAlpha = ba;
      const p = META.exprs.brow_raise;
      ctx.drawImage(BROW, p.x, p.y, p.w, p.h);
      ctx.globalAlpha = 1;
    }

    const mix = weightsAt(t);
    let sum = mix["closed"] || 0;
    for (const st in mix) {
      if (st === "closed") continue;
      const w = mix[st];
      const p = META.mouths[st];
      if (!p || w <= 0.002) continue;
      ctx.globalAlpha = Math.max(0, Math.min(1, w / (sum + w)));
      ctx.drawImage(MOUTHS[st], p.x, p.y, p.w, p.h);
      sum += w;
    }
    ctx.globalAlpha = 1;

    const bc = blinkC(t);
    if (bc > 0.003) {
      const ph = META.exprs.eyes_half, pc = META.exprs.eyes_closed;
      if (bc <= 0.5) {
        ctx.globalAlpha = bc * 2;
        ctx.drawImage(EYEH, ph.x, ph.y, ph.w, ph.h);
      } else {
        ctx.globalAlpha = 1;
        ctx.drawImage(EYEH, ph.x, ph.y, ph.w, ph.h);
        ctx.globalAlpha = bc * 2 - 1;
        ctx.drawImage(EYEC, pc.x, pc.y, pc.w, pc.h);
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // 圆环
    if (OPT.ringW > 0) {
      ctx.beginPath(); ctx.arc(cx, cy, r - OPT.ringW * 0.5, 0, Math.PI * 2);
      ctx.lineWidth = OPT.ringW; ctx.strokeStyle = OPT.ring; ctx.stroke();
    }
    ctx.restore();
  }

  if (window.PVK && PVK.layer) PVK.layer(function (D, t) { draw(D.ctx, t); });
  window.DH_PIP = { draw: draw, opt: OPT };
})();
// ==== DH_PIP_END ====
