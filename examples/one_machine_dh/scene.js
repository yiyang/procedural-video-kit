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
/* 一器一理 · 样片（B-52）
 *
 * 版式语法：
 *   深蓝工程图底 + 细网格；左上栏目标签；20 秒内五幕；
 *   开场先放一张真实照片（标图源），其余全部是 Canvas 2D 蓝图矢量：
 *   俯视轮廓、尺寸线、四个双联吊舱逐台点亮、机翼油箱灌油、1952→2050 时间线。
 *   底部字幕用 PVK 内置画家，右上角 LOGO 由 pvk render 自动叠。
 *
 * 出片：
 *   bash build.sh
 */

PVK.theme({
  subSize: 50,
  subColor: "#f3ead8",
  subStroke: "rgba(7,19,29,0.95)",
  subStrokeWidth: 3,
  subBaseline: 1670,
});

const W = 1080, H = 1920;
const C = {
  bg: "#07131d",
  ink: "#f3ead8",
  line: "#cfe6f2",
  soft: "rgba(207,230,242,0.62)",
  dim: "rgba(207,230,242,0.34)",
  faint: "rgba(207,230,242,0.12)",
  steel: "#8fb8cc",
  body: "#1c4b68",
  bodyHi: "#2f6f92",
  amber: "#ffb35c",
  amberHi: "#ffd79a",
};

const FONT_SANS = '"Noto Sans CJK SC", "PingFang SC", sans-serif';
const FONT_SERIF = '"Noto Serif CJK SC", "Songti SC", serif';
const FONT_MONO = '"Noto Sans Mono", "DejaVu Sans Mono", monospace';

const TL = window.TIMELINE;
const L = (i) => (TL.lines[i] ? TL.lines[i].start : 1e9);

const PHOTO = new Image();
PHOTO.src = "assets/b52_usaf.jpg";

const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const seg = (t, a, b) => clamp((t - a) / (b - a));

function roundRect(c, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/* 底：深蓝 + 径向渐亮 + 90px 网格 */
function drawPlate(c, t) {
  c.save();
  c.fillStyle = C.bg;
  c.fillRect(0, 0, W, H);
  const g = c.createRadialGradient(540, 880, 80, 540, 880, 1150);
  g.addColorStop(0, "rgba(26,77,108,0.30)");
  g.addColorStop(0.58, "rgba(10,31,45,0.10)");
  g.addColorStop(1, "rgba(2,8,13,0.58)");
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  c.strokeStyle = "rgba(180,220,238,0.055)";
  c.lineWidth = 1;
  for (let x = 60; x < W; x += 90) {
    c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke();
  }
  for (let y = 90; y < H; y += 90) {
    c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke();
  }
  c.restore();
}

function drawHeader(D) {
  D.rect(88, 94, 6, 34, { fill: C.amber, radius: 1 });
  D.text("熊猫说说 · 一器一理", 110, 124, {
    size: 30, weight: 600, color: C.amber, family: FONT_SANS, letterSpacing: 1,
  });
  D.line(88, 162, 500, 162, { color: "rgba(207,230,242,0.30)", width: 1.5 });
}

function cornerMarks(c, x, y, w, h, a = 0.9) {
  c.save();
  c.strokeStyle = `rgba(255,205,130,${a})`;
  c.lineWidth = 3;
  const k = 26;
  c.beginPath();
  c.moveTo(x + k, y); c.lineTo(x, y); c.lineTo(x, y + k);
  c.moveTo(x + w - k, y); c.lineTo(x + w, y); c.lineTo(x + w, y + k);
  c.moveTo(x + k, y + h); c.lineTo(x, y + h); c.lineTo(x, y + h - k);
  c.moveTo(x + w - k, y + h); c.lineTo(x + w, y + h); c.lineTo(x + w, y + h - k);
  c.stroke();
  c.restore();
}

function drawPhoto(D, t) {
  const c = D.ctx;
  const x = 88, y = 430, w = 904, h = 604;
  const im = PHOTO;
  c.save();
  c.shadowColor = "rgba(0,0,0,0.55)";
  c.shadowBlur = 34;
  c.shadowOffsetY = 14;
  c.fillStyle = "#07131d";
  roundRect(c, x, y, w, h, 16);
  c.fill();
  c.restore();
  c.save();
  roundRect(c, x, y, w, h, 16);
  c.clip();
  if (im.complete && im.naturalWidth) {
    const zoom = 1.04 - 0.04 * ease(t / 2.6);
    const sw = im.naturalWidth / zoom, sh = im.naturalHeight / zoom;
    const sx = (im.naturalWidth - sw) * 0.48, sy = (im.naturalHeight - sh) * 0.45;
    c.drawImage(im, sx, sy, sw, sh, x, y, w, h);
  }
  const shade = c.createLinearGradient(0, y, 0, y + h);
  shade.addColorStop(0, "rgba(5,16,25,0.08)");
  shade.addColorStop(1, "rgba(5,16,25,0.42)");
  c.fillStyle = shade;
  c.fillRect(x, y, w, h);
  c.restore();
  c.save();
  c.strokeStyle = "rgba(207,230,242,0.44)";
  c.lineWidth = 2.4;
  roundRect(c, x, y, w, h, 16);
  c.stroke();
  c.restore();
  cornerMarks(c, x, y, w, h, 0.9);
  // 图源与照片说明走 read:false，不参与验读
  D.text("U.S. Air Force / Gerald R. Willis", x + 20, y + h - 22, {
    size: 22, color: "rgba(243,234,216,0.86)", family: FONT_MONO, read: false,
  });
}

/* 俯视 B-52 蓝图：机首朝上。k 为整体缩放。 */
function drawPlane(c, cx, cy, k, opt = {}) {
  const alpha = opt.alpha == null ? 1 : opt.alpha;
  const prog = opt.prog == null ? 1 : opt.prog; // 轮廓绘制进度
  const a = (v) => clamp((prog - v) / 0.28);

  c.save();
  c.globalAlpha *= alpha;
  c.lineJoin = "round";
  c.lineCap = "round";

  // 机翼
  const wingFill = opt.wingFill || "rgba(28,75,104,0.72)";
  const wing = new Path2D();
  wing.moveTo(cx - 30 * k, cy - 68 * k);
  wing.lineTo(cx - 270 * k, cy + 94 * k);
  wing.lineTo(cx - 252 * k, cy + 142 * k);
  wing.lineTo(cx - 30 * k, cy + 48 * k);
  wing.closePath();
  const wingR = new Path2D();
  wingR.moveTo(cx + 30 * k, cy - 68 * k);
  wingR.lineTo(cx + 270 * k, cy + 94 * k);
  wingR.lineTo(cx + 252 * k, cy + 142 * k);
  wingR.lineTo(cx + 30 * k, cy + 48 * k);
  wingR.closePath();

  // 平尾
  const tail = new Path2D();
  tail.moveTo(cx - 18 * k, cy + 184 * k);
  tail.lineTo(cx - 112 * k, cy + 246 * k);
  tail.lineTo(cx - 100 * k, cy + 270 * k);
  tail.lineTo(cx - 18 * k, cy + 222 * k);
  tail.closePath();
  const tailR = new Path2D();
  tailR.moveTo(cx + 18 * k, cy + 184 * k);
  tailR.lineTo(cx + 112 * k, cy + 246 * k);
  tailR.lineTo(cx + 100 * k, cy + 270 * k);
  tailR.lineTo(cx + 18 * k, cy + 222 * k);
  tailR.closePath();

  c.globalAlpha *= a(0.06);
  c.fillStyle = wingFill;
  c.fill(wing); c.fill(wingR);
  c.strokeStyle = "rgba(207,230,242,0.88)";
  c.lineWidth = 2.6 * k;
  c.stroke(wing); c.stroke(wingR);
  c.fillStyle = "rgba(28,75,104,0.56)";
  c.fill(tail); c.fill(tailR);
  c.stroke(tail); c.stroke(tailR);

  // 机身
  c.globalAlpha = alpha * a(0.0);
  const fus = new Path2D();
  fus.moveTo(cx, cy - 270 * k);
  fus.quadraticCurveTo(cx + 30 * k, cy - 236 * k, cx + 32 * k, cy - 150 * k);
  fus.lineTo(cx + 34 * k, cy + 130 * k);
  fus.quadraticCurveTo(cx + 30 * k, cy + 226 * k, cx, cy + 274 * k);
  fus.quadraticCurveTo(cx - 30 * k, cy + 226 * k, cx - 34 * k, cy + 130 * k);
  fus.lineTo(cx - 32 * k, cy - 150 * k);
  fus.quadraticCurveTo(cx - 30 * k, cy - 236 * k, cx, cy - 270 * k);
  fus.closePath();
  c.fillStyle = "rgba(35,92,124,0.92)";
  c.fill(fus);
  c.strokeStyle = "rgba(207,230,242,0.92)";
  c.lineWidth = 2.8 * k;
  c.stroke(fus);
  // 驾驶舱弧线
  c.beginPath();
  c.moveTo(cx - 14 * k, cy - 212 * k);
  c.quadraticCurveTo(cx, cy - 230 * k, cx + 14 * k, cy - 212 * k);
  c.strokeStyle = "rgba(255,215,154,0.8)";
  c.lineWidth = 2.2 * k;
  c.stroke();

  // 四个双联吊舱：内/外各一对
  const pods = [
    { x: -238, lit: 0.72 }, { x: -136, lit: 0.50 },
    { x: 136, lit: 0.62 }, { x: 238, lit: 0.82 },
  ];
  pods.forEach((p, idx) => {
    const px = cx + p.x * k, py = cy + 70 * k;
    const pw = 44 * k, ph = 116 * k;
    c.save();
    c.globalAlpha = alpha * a(0.28 + idx * 0.05);
    c.fillStyle = opt.podFill || "#15415a";
    roundRect(c, px - pw / 2, py - ph / 2, pw, ph, 18 * k);
    c.fill();
    c.strokeStyle = opt.podStroke || "rgba(207,230,242,0.88)";
    c.lineWidth = 2.4 * k;
    c.stroke();
    // 两个喷口
    const glow = opt.engines ? (0.45 + 0.55 * Math.sin((opt.t || 0) * 3.6 - idx * 0.85) ** 2) : 0;
    for (const dx of [-10 * k, 10 * k]) {
      c.beginPath();
      c.arc(px + dx, py + 45 * k, 7 * k, 0, Math.PI * 2);
      c.fillStyle = opt.engines ? `rgba(255,196,112,${0.45 + 0.5 * glow})` : "rgba(143,184,204,0.55)";
      c.fill();
      if (opt.engines) {
        c.save();
        c.globalAlpha *= 0.45 * glow;
        c.fillStyle = "#ffd79a";
        c.beginPath();
        c.arc(px + dx, py + 45 * k, 13 * k, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
    }
    c.restore();
  });

  // 竖直尾翼
  c.globalAlpha = alpha * a(0.16);
  c.strokeStyle = "rgba(207,230,242,0.86)";
  c.lineWidth = 2.2 * k;
  c.beginPath();
  c.moveTo(cx, cy + 168 * k);
  c.lineTo(cx, cy + 270 * k);
  c.stroke();

  c.restore();
}

/* 尺寸线 */
function dimV(c, x, y1, y2, alpha = 1) {
  c.save();
  c.globalAlpha *= alpha;
  c.strokeStyle = "rgba(255,205,130,0.86)";
  c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(x, y1); c.lineTo(x, y2); c.stroke();
  for (const y of [y1, y2]) {
    c.beginPath(); c.moveTo(x - 12, y); c.lineTo(x + 12, y); c.stroke();
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8, y + 16); c.lineTo(x - 8, y + 16); c.closePath();
    c.fillStyle = "rgba(255,205,130,0.86)"; c.fill();
  }
  c.restore();
}
function dimH(c, x1, x2, y, alpha = 1) {
  c.save();
  c.globalAlpha *= alpha;
  c.strokeStyle = "rgba(255,205,130,0.86)";
  c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke();
  for (const x of [x1, x2]) {
    c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x, y + 12); c.stroke();
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 14, y + 8); c.lineTo(x - 14, y - 8); c.closePath();
    c.fillStyle = "rgba(255,205,130,0.86)"; c.fill();
  }
  c.restore();
}

function chipText(D, text, cx, cy, size, color = C.amberHi) {
  const w = Math.max(120, text.length * size * 0.78 + 48);
  D.rect(cx - w / 2, cy - size * 0.78, w, size * 1.42, {
    fill: "rgba(7,19,29,0.88)", stroke: "rgba(207,230,242,0.20)", strokeWidth: 1.5, radius: 8,
  });
  D.text(text, cx, cy, {
    size, weight: 600, color, family: FONT_SANS, align: "center",
  });
}

function waveFill(c, path, x0, x1, yTop, yBottom, prog, t) {
  c.save();
  c.clip(path);
  const level = yBottom - (yBottom - yTop) * prog;
  c.fillStyle = "rgba(255,179,92,0.24)";
  c.beginPath();
  c.moveTo(x0, yBottom);
  c.lineTo(x0, level + Math.sin(t * 2.4) * 6);
  for (let x = x0; x <= x1; x += 12) {
    c.lineTo(x, level + Math.sin(x * 0.025 + t * 2.2) * 7);
  }
  c.lineTo(x1, yBottom);
  c.closePath();
  c.fill();
  c.strokeStyle = "rgba(255,215,154,0.72)";
  c.lineWidth = 2.2;
  c.beginPath();
  for (let x = x0; x <= x1; x += 12) {
    const y = level + Math.sin(x * 0.025 + t * 2.2) * 7;
    if (x === x0) c.moveTo(x, y); else c.lineTo(x, y);
  }
  c.stroke();
  c.restore();
}

/* ============================== 场景 ============================== */

PVK.scene({
  from: 0,
  to: 1e9,
  draw(D, t) {
    const c = D.ctx;
    drawPlate(c, t);
    drawHeader(D);

    const t1 = L(1), t2 = L(2), t3 = L(3), t4 = L(4), t5 = L(5);

    if (t < t1) {
      // 第一幕：真照片 + 片名
      drawPhoto(D, t);
      D.text("B-52", 88, 1290, {
        size: 210, weight: 700, color: C.ink, family: FONT_SERIF,
      });
      D.line(92, 1342, 92 + 300 * ease(t / 1.2), 1342, { color: C.amber, width: 3 });
      D.text("第 06 期", 88, 1452, {
        size: 30, color: C.soft, family: FONT_MONO, letterSpacing: 2,
      });
      // 轻微扫描线
      const sy = 430 + ((t * 190) % 604);
      c.save();
      c.globalAlpha = 0.12;
      c.fillStyle = C.amberHi;
      c.fillRect(88, sy, 904, 2);
      c.restore();
    } else if (t < t2) {
      // 第二幕：俯视轮廓 + 机长/翼展尺寸
      const cy = 900;
      const prog = ease(seg(t, t1, t1 + 0.85));
      drawPlane(c, 540, cy, 0.98, { prog, alpha: 1, engines: false });
      const dimA = ease(seg(t, t1 + 0.25, t1 + 0.7));
      dimV(c, 168, cy - 270, cy + 270, dimA);
      chipText(D, "机长 48.5 米", 168, cy + 10, 28);
      dimH(c, 540 - 270, 540 + 270, cy + 340, dimA);
      chipText(D, "翼展 56.4 米", 540, cy + 340, 28);
    } else if (t < t3) {
      // 第三幕：八台发动机，四个双联吊舱
      const cy = 900;
      drawPlane(c, 540, cy, 0.98, { prog: 1, alpha: 1, engines: true, t });
      D.text("8 台发动机", 540, 440, {
        size: 44, weight: 700, color: C.amberHi, family: FONT_SANS, align: "center",
      });
      D.text("4 个双联吊舱", 540, 1450, {
        size: 40, weight: 600, color: C.line, family: FONT_SANS, align: "center",
      });
      // 引线从文字指向吊舱
      c.save();
      c.strokeStyle = "rgba(255,205,130,0.55)";
      c.lineWidth = 2;
      c.setLineDash([5, 7]);
      c.beginPath(); c.moveTo(466, 466); c.lineTo(407, 892); c.stroke();
      c.restore();
    } else if (t < t4) {
      // 第四幕：机翼整体油箱灌油
      const cy = 900;
      const k = 0.98;
      const prog = ease(seg(t, t3 + 0.15, t3 + 1.9));
      // 先起一份只含机翼的 plane 底图
      drawPlane(c, 540, cy, k, { prog: 1, alpha: 0.55, engines: false });
      const left = new Path2D();
      left.moveTo(540 - 30 * k, cy - 68 * k);
      left.lineTo(540 - 270 * k, cy + 94 * k);
      left.lineTo(540 - 252 * k, cy + 142 * k);
      left.lineTo(540 - 30 * k, cy + 48 * k);
      left.closePath();
      const right = new Path2D();
      right.moveTo(540 + 30 * k, cy - 68 * k);
      right.lineTo(540 + 270 * k, cy + 94 * k);
      right.lineTo(540 + 252 * k, cy + 142 * k);
      right.lineTo(540 + 30 * k, cy + 48 * k);
      right.closePath();
      waveFill(c, left, 540 - 270 * k, 540 - 30 * k, cy - 68 * k, cy + 142 * k, prog, t);
      waveFill(c, right, 540 + 30 * k, 540 + 270 * k, cy - 68 * k, cy + 142 * k, prog, t);
      // 再画一遍机翼描边压住
      c.save();
      c.strokeStyle = "rgba(207,230,242,0.92)";
      c.lineWidth = 2.8;
      c.stroke(left); c.stroke(right);
      c.restore();
      D.text("机翼就是油箱", 88, 420, {
        size: 44, weight: 700, color: C.amberHi, family: FONT_SANS,
      });
      D.text("142 吨", 992, 1450, {
        size: 54, weight: 700, color: C.amberHi, family: FONT_MONO, align: "right",
      });
    } else {
      // 第五幕：1952 → 2050s 时间线
      const cy = 720;
      drawPlane(c, 540, cy, 0.62, { prog: 1, alpha: 0.55, engines: false });
      D.text("1952 → 2050s", 540, 1110, {
        size: 66, weight: 700, color: C.amberHi, family: FONT_MONO, align: "center",
      });
      const x1 = 150, x2 = 930, y = 1220;
      const sg = ease(seg(t, t4 + 0.1, t4 + 1.4));
      c.save();
      c.strokeStyle = "rgba(207,230,242,0.40)";
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke();
      c.strokeStyle = C.amber;
      c.lineWidth = 4;
      c.beginPath(); c.moveTo(x1, y); c.lineTo(x1 + (x2 - x1) * sg, y); c.stroke();
      c.fillStyle = C.amber;
      c.beginPath(); c.arc(x1 + (x2 - x1) * sg, y, 8, 0, Math.PI * 2); c.fill();
      c.fillStyle = "rgba(207,230,242,0.55)";
      for (let i = 0; i <= 8; i++) {
        const x = x1 + (x2 - x1) * i / 8;
        c.fillRect(x - 1, y + 14, 2, i % 4 === 0 ? 16 : 8);
      }
      c.restore();
      if (t < t5) {
        D.text("七十多年", 540, 1370, {
          size: 44, weight: 600, color: C.line, family: FONT_SANS, align: "center",
        });
      } else {
        D.text("还在飞", 540, 1370, {
          size: 54, weight: 700, color: C.ink, family: FONT_SANS, align: "center",
        });
      }
    }

    // 底部一条极细的进度线（不夺目）
    c.save();
    c.fillStyle = "rgba(255,205,130,0.55)";
    c.fillRect(0, H - 6, W * clamp(t / TL.total), 6);
    c.restore();
  },
});