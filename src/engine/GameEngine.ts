import type {
    GameState, EventDef, EventEffect,
    CardDef, EndingDef, VariableConfig, NpcDef, LocationDef
} from './types.js';
import { CARD_IDS } from './types.js';

const { DISSATISFACTION: CARD_DISSATISFACTION, SUSPICION: CARD_SUSPICION,
        INDULGE: CARD_INDULGE, CONQUEST: CARD_CONQUEST, EXTRAVAGANCE: CARD_EXTRAVAGANCE,
        KILLING: CARD_KILLING } = CARD_IDS;

// 孫權的扭曲執念——每次使用縱欲牌輪替一段敘事（愛你但嫉妒你心裡有伯符）
const INDULGE_SCENES: string[] = [
    '「公瑾，」他開口，聲音比外面的夜風要輕，「你今晚——你心裡，有沒有想到兄長？」\n\n你沒有立刻回答。\n\n「不用怕說，」他繼續，某種東西壓在他的聲音裡，你分不清是緊張還是別的，「孤只是想知道。」\n\n你說：「偶爾。」\n\n沉默了很長一段時間。然後他說：「偶爾多，還是偶爾少？」\n\n你沒有辦法回答這個問題，因為那個問題不是這樣計算的。\n\n他沒有再追問，但你感覺到他沒有得到想要的答案——他把那個沒得到的答案放到了某個地方，等著下一次。',

    '他什麼都沒說，就是盯著你看，盯了很長一段時間，然後說：「公瑾，你記不記得兄長是什麼樣子？」\n\n這個問題來得太突然，你沒有準備。\n\n「記得，」你說，「怎麼了？」\n\n他搖了搖頭，說：「沒什麼。」\n\n但他的眼神告訴你有什麼。那雙眼睛裡有一種說不清楚的東西——是嫉妒，是傷心，是對一個死人的嫉妒，那是一種荒誕的情緒，但它真實地在那裡。\n\n死的人沒有走，死的人只是停在某個地方不動了，然後活著的人繞著他轉，一圈又一圈，越轉越近。',

    '「公瑾，」他靠近，聲音很低，「孤要問你一件事，你如實告訴孤。」\n\n你說：「問。」\n\n「兄長走了這麼多年，你還會想他嗎？」\n\n你沒有猶豫：「會。」\n\n他的眼神變了一下，那個變化很微妙，你不確定是難過還是確認了某件他早就知道的事。\n\n「你什麼時候想他最多？」\n\n你說：「沒有規律。」\n\n「那你現在——此刻，你想他嗎？」\n\n你看著他，想了很久，才說：「你為什麼要問這個？」\n\n他沉默了。然後說：「孤只是——孤不想讓他贏。」\n\n那句話說出來，他大概自己也知道說了什麼。他移開眼神，說：「算了，你睡吧。」',

    '他說了很多話，說的是軍務、是江東、說到一半突然停下來，問了一句很不相干的話：\n\n「公瑾，如果兄長還在，你現在會在哪裡？」\n\n你說：「大概也在這裡。」\n\n「不一樣，」他說，「如果兄長還在，你就不必那麼累，你可以打你想打的仗，不用管其他的——」\n\n他停下來，沒有繼續說。你明白他沒說完的那句話是什麼：不用管我。\n\n你看著他，說：「主公，現在也不差。」\n\n他看了你一眼，沒有說什麼，轉過身，不讓你看見他的臉。',

    '今夜他一直話不多，只是讓你坐著，自己也坐著，窗外有月。\n\n過了很長一段時間，他說：「公瑾，你知道孤為什麼一定要留住你嗎？」\n\n你說：「臣不知道。」\n\n「因為你是兄長留下來的人。」他說。他說這話的語氣沒有任何起伏，像是在說一件擺在面前的事實，「他走的時候把你給了孤。孤一直在想，孤得到的是你，還是兄長的一部分？」\n\n你沒有說話。\n\n「有時候孤在想，」他繼續，語氣仍然很平，「如果孤讓你走，孤是不是就把兄長也徹底放掉了？」\n\n那個問題說完，他自己也沉默了。然後他說：「算了。你留著。孤需要你留著。」\n\n他說的是「需要」，不是「想要」，也不是「喜歡」。你聽出了那個字的重量，它是一種更誠實的東西，也是一種更沉的東西。',

    '他今天心情不好，你能看出來，但你沒有問。\n\n最後是他先開口，說：「公瑾，你有沒有後悔過，跟著兄長走這條路？」\n\n你說：「沒有。」\n\n「跟著孤呢？」\n\n這個問題比上一個難。你停頓了一下，說：「也沒有。」\n\n他看著你，說：「你說謊。」\n\n你說：「臣沒有說謊。」\n\n「你說謊，」他重複，但語氣沒有生氣，只是平靜，「你在孤面前說的很多話都是真的，但這一句不是，因為這一句太乾淨了——真的沒有後悔的人，不會說得那麼乾淨。」\n\n你看著他，沒有說話。\n\n他說：「算了，孤不是要你認。孤只是——想知道你是什麼感覺。哪怕你說謊，也讓孤知道你在想什麼。」\n\n那句話的底層是：孤寧可你騙孤，也不要你在孤面前閉嘴。\n\n你把那句話放在心裡轉了一轉，轉出來的東西，不是你預期的形狀。',

    '他喝了酒，不多，但比平時多一點。\n\n他說：「公瑾，你知道最讓孤難受的是什麼嗎？」\n\n你說：「不知道。」\n\n「是孤知道你心裡有兄長，但孤沒有辦法怪你。」他說，聲音比平時更直，像是酒讓他少了某一層，「孤怪你，你說：臣對主公忠心耿耿，臣沒有二心。那是真的，孤也知道那是真的。問題是，那個忠心，最根上，是不是為了他？」\n\n你沒有立刻回答。\n\n「你不用說，」他擺擺手，「你不說，孤也知道答案。孤就是想讓你知道，孤知道這件事。孤和你，之間有個他，這件事孤從來沒有忘過。」\n\n他說完，把杯子放下，說：「行了，今天說到這裡。你別走，孤不讓你走。」\n\n他說「不讓你走」的語氣，是命令，也是懇求，那兩種東西混在一起，讓你分不清楚哪個更重。',

    '他忽然說：「公瑾，你說孤夠不夠好？」\n\n那個問題讓你愣了一下，因為你從沒想過他會問這個。\n\n你說：「主公說的是哪方面？」\n\n「就是——夠不夠好。」他說，語氣有點說不清楚的東西，像是一個平時不問這種問題的人，忽然沒有辦法不問，「比兄長，孤夠不夠好？」\n\n廳裡的燈光照在他臉上，他的表情裡有什麼東西是你沒有見過的。\n\n你說：「主公和伯符是不同的人，沒有辦法比。」\n\n「這是外交辭令，」他說，「孤要你說真的。」\n\n你沉默了很長一段時間。然後說：「主公有主公的好。」\n\n他聽完，沉默了一會兒，說：「孤知道這句話是什麼意思。」然後他說：「夠了，今天這樣就夠了。」\n\n他說的「夠了」是什麼意思，你沒有問，他也沒有再解釋。',
];

// 奢靡牌使用敘事——大撒金銀，孫權收到了信號
const EXTRAVAGANCE_SCENES: string[] = [
    '你讓人備了禮，備得比往常鄭重——珍饈、錦緞、一瓶難得的陳年酒，走孫侯那邊的路子送進去，說是都督敬奉主公。\n\n孫權那天收到之後，沒說什麼，只是晚些時候讓人帶了話過來，說主公今晚心情不錯，讓你有空去坐坐。\n\n你沒有去，回話說有要務。\n\n第二天，孫權路過你面前，看了你一眼，說：「公瑾昨晚的東西孤收到了。」停頓。「你不必這樣。」\n\n你說：「臣是心意。」\n\n他又看了你一眼，說了一句讓你難以判斷的話：「知道了。」\n\n那個知道了，讓你感覺到今日的不滿被收進去了，但下一次，他可能會等著你再出手。',

    '你這回出手比平時大方，花的是自己多省出來的那點餘錢，讓都督府的人換了一批新的陳設和禮器，一半送進宮，一半留在府上撐場面。\n\n魯肅聽說了，特地來問你：「公瑾，你這是……」\n\n你說：「置辦了些東西。」\n\n他說：「我知道你置辦了什麼，我是說……值嗎？」\n\n你說：「值不值得讓魯子敬來評，孤自己算。」\n\n他停了一下，說：「好吧。」\n\n孫權那邊聽說之後，讓人帶了話：「公瑾有心了。」\n\n就這四個字，但那四個字讓今天的不滿消了，讓你感覺到今日稍微安穩了一點——代價是你讓他知道，你是會為了這個花錢的。',

    '你讓張昭牽線，在一次閒暇的場合，出了一大筆銀子辦了一場席面，請了幾位重臣，規格比你平時的用度高出三個檔次，席間你說是慶祝近來江東諸事順遂，敬了主公一盅。\n\n孫權接過，喝了，說：「公瑾有心。」他說這話的時候臉上有一種難得的鬆動，那種鬆動是真的，不是做出來的。\n\n後來張昭私下跟你說：「主公高興了，今天的事算是過了。」\n\n你說：「那就好。」\n\n張昭說：「但是……」他停了一下，沒有繼續說。\n\n你說：「子布有話說？」\n\n他說：「……沒有，都督自己知道就好。」\n\n那個沒有說出口的「但是」，讓你在之後好幾天都在想，張昭當時想說的是什麼。',
];

// 人物周旋敘事——根據 NPC 類型輪替
const NPC_CANCEL_SCENES: Record<string, string[]> = {
    lusu: [
        '魯肅去了，你沒有去。\n\n他回來之後，站在你面前，臉上是那種已經習慣了這件差事的表情，說：「我說了，都督最近事多，那件事是有誤會的，主公聽了，讓我回來告訴你，說他知道了，以後注意。」\n\n你說：「謝子敬。」\n\n他說：「不謝。」停頓，「只是——都督，我這樣跑來跑去，主公那邊問我多了，我也不知道每次該說什麼。」\n\n你說：「你就說有誤會。」\n\n他看了你一眼，說：「……好。那下次繼續說有誤會。」\n\n他走了。你聽見他離開的腳步，想了一想，那個腳步聲是一種叫做「任勞任怨但我會繼續告訴孫權的」的頻率，你非常熟悉。',
        '魯肅去了，來回花了一個時辰，回來的時候說：「說好了，今天這件事就算了。主公說，他理解都督。」\n\n你說：「主公怎麼說的，子敬說原話。」\n\n他頓了一下，說：「主公說：公瑾做事，孤是信的，只是信歸信，有些事需要說清楚，以後說清楚就好。」\n\n你聽完，說：「好。謝子敬。」\n\n魯肅說：「不謝，只是……主公問了我一句，我說你一聲：他問你最近心情怎麼樣。」\n\n你說：「你怎麼答的？」\n\n他說：「我說，都督一向如常。」停頓，「然後他說：如常就好，孤在意他。」\n\n那句「孤在意他」送到你手上，包裝是溫柔的，讓你沒有辦法還手。',
    ],
    lumengyoung: [
        '呂蒙去了，帶著他那種年輕將領特有的認真勁，說他去替你說清楚，讓你放心。\n\n一個時辰後他回來，臉色稍微複雜了一點，但還是挺著，說：「說好了，主公說了解了，那件事不再追。」\n\n你說：「你說了什麼？」\n\n他說：「我說都督一向忠於主公，那件事是外人說的，都督本人不是那個意思。」\n\n你說：「主公怎麼說？」\n\n他說：「主公說……主公說：孤知道，孤只是有時候想確認一下。」停頓，「然後他問我，你平時話多不多。」\n\n你說：「然後你說什麼？」\n\n呂蒙說：「我說……都督話不多，但說的都是要緊的事。」\n\n「他聽了點頭，然後說：那就好。」\n\n你把那個對話在心裡過了一遍，感覺孫權今天通過呂蒙又多了解了你一點，這件事讓你有一種說不清楚是感謝還是警覺的感覺。',
        '呂蒙這回去得很積極，穿得也比平時正式了一點，說他去幫你把這件事說開。\n\n你看著他，想了想，讓他去了。\n\n他回來之後，眼神裡有種很努力隱藏的委屈，說：「說好了，主公說這件事過去了。」\n\n你說：「你還好？」\n\n他說：「我沒事。」停頓，「主公問了我一些都督的事，我都如實說了。」\n\n你說：「如實說了什麼？」\n\n他說：「就是……都督平時怎麼待人，怎麼做事，喜歡吃什麼，幾時起來幾時睡……」\n\n你沉默了一下，說：「他問到吃什麼了？」\n\n呂蒙說：「對，主公說想多了解都督。」然後他補了一句：「我覺得主公是真的很在乎都督。」\n\n你沒有評論這個判斷。那個「在乎」，你在意的那個版本，比呂蒙想的要複雜得多。',
    ],
    zhangyao: [
        '張昭去了，不到半個時辰就回來了。\n\n他說：「說好了。」就這三個字。\n\n你說：「具體說了什麼？」\n\n他說：「主公問，我答，主公說知道了，事情就這樣了。」\n\n你說：「子布說了什麼？」\n\n他想了一下，說：「我說，都督那件事，是職責所在，主公若有疑慮，可直接詢問都督本人，不必透過旁人。主公聽了，說：孤知道，孤只是有時候多想。然後他說：讓都督以後直接跟孤說。」\n\n你說：「謝子布。」\n\n張昭說：「不謝。只是……」他停了一下，說：「主公說，都督是能說話的人，讓都督別把什麼都悶在心裡。——這句話我轉告你，你知道是什麼意思就好。」\n\n你知道是什麼意思：孫權想讓你把心裡的話說出來，方便他判斷你心裡有什麼。這和關心不是一回事。',
        '張昭這次去了，遞了一份奏折上去。\n\n奏折是他親筆寫的，措辭是你見過他用得最周全的那種——每一句話都有兩層讀法，一層是字面上的，一層是給孫權留著的解釋空間，讓他可以用任何一種方式讀，讀完都覺得是對的。（張昭從年輕時候開始就有專用的奏折謄清人，那個人的職責就是把張昭起草的東西抄得清楚整齊，字跡比原稿更好看，讓看的人在第一眼就覺得這份奏折是正式且可信的。據說孫策時代，張昭一天能遞十六份奏折，謄清人一天不能休息。那個傳統到今天還在——謄清人的助手有兩個，助手的助手有一個，整個謄清體系已經比張昭本人更複雜了。）\n\n孫權讀完，說了一句：「子布啊，辛苦了。」\n\n張昭說：「臣份內之事，不敢稱辛苦。」\n\n孫權說：「那件事就算了。」\n\n張昭回來，把孫權說的話原話告訴你：「那件事就算了。」停頓，「主公是這樣說的。」\n\n然後他說：「都督，以後有什麼事，可以告訴我。我不保證每次都有用，但我可以試。」\n\n他說這話的語氣很平，但那個「可以試」比你預期的更真誠。你站在那裡，一時說不出話。',
    ],
    chengpu: [
        '程普去了，直接去了，沒有提前讓人通報，就這樣走到孫權面前站著。\n\n他說話不多，說的是：「主公，老夫在江東打仗三十年，從先主到主公，老夫見過的人比主公多，見過的仗比主公多。老夫今日想說一件事：周都督那件事，老夫看過，沒有問題。老夫以三十年的聲譽作保。」\n\n孫權沉默了一會兒，說：「程公啊，你這樣說，孤也不好再說什麼了。」\n\n程普說：「主公不用說什麼，主公只要記著老夫說了這話就行。」\n\n孫權說：「孤記著。好，這件事就算了。」\n\n程普出來，沒有來找你，讓人帶了一個字過來：「妥」。\n\n你把那個字放在手裡看了一會兒。這個人，你們之間有過很多不愉快，他叫過你「周瑜」而不是「都督」，他讓人傳話說年輕人不懂事，他讓你的軍令比預定時辰晚到。但今天他用他的三十年替你說了一個字，你不知道該怎麼放這件事，只知道它的重量比你預期的要重。',
    ],
    huanggai: [
        '黃蓋去見孫權的時候，沒有帶奏折，沒有提前排班，就這樣直接去了。\n\n孫權問他有何事，他說：「主公，老夫想說一件事。」然後他把外袍解了，轉身，把背給孫權看。\n\n那些疤，孫權見過——苦肉計那一役，黃蓋挨了多少杖，每一條都記得清楚，那不是普通的鞭打，是認真打出來的傷，打了好幾天，打到皮開肉綻，打到大營裡的醫官私下向你說這個人可能撐不住。\n\n「主公，」黃蓋說，把外袍重新穿上，「老夫這背上的傷是誰讓老夫挨的？那場仗是誰謀算的？老夫那時候信那個人，今天老夫還是信他。老夫這把老骨頭的信用，換這一次轉圜，值不值，主公自己算。」\n\n孫權沉默了很長時間，說：「公覆啊，你不必這樣。」\n\n黃蓋說：「主公覺得老夫說了什麼了不起的話嗎？老夫只是說了個事實。」\n\n孫權說：「好好好，那件事孤不追了。」\n\n黃蓋出來之後，你在廊下碰見他。他往你這邊看了一眼，說了一個字：「行了。」然後繼續走，沒有停。你站在那裡，背後的寒意慢慢散了一點。',
    ],
    ganning: [
        '甘寧去了，帶著他的人去了。\n\n不是一個人，是他帶了大概十幾個兄弟一起去的。那些人是他當年當水賊時候的舊部，現在都是江東的兵，跟甘寧的時間比跟任何人都長，說話的方式是那種江湖人的說話方式——直接、大聲、沒有廢話，但個個有情有義。（陳宮說過：真正靠得住的，不是什麼忠孝仁義，是那種不管什麼情況都不會跑的義氣，我的兄弟們個個如此。新三國裡陳宮說的是他養的蛐蛐兒，但放在甘寧這裡，一樣適用。）\n\n孫權看著甘寧帶了一堆人走進來，說：「興霸，你帶這麼多人來做什麼？」\n\n甘寧說：「主公啊，我帶他們來作證。我讓他們親眼看著我跟主公說清楚這件事，然後他們各自去各自的地方，每個人說一遍，這件事就算板上釘釘了。」\n\n孫權說：「……板上釘釘？」\n\n甘寧說：「是。我的兄弟說過的話，是算數的。」\n\n孫權沉默了一下，看了看那十幾個人，說：「行，孤信你。那件事，孤算了。甘將軍，下次來見孤，能不能少帶幾個人。」\n\n甘寧說：「我試試，但不保證。」\n\n那十幾個人，一個都沒說話，但都點了頭，然後整齊地跟著甘寧走了出去。孫權看著他們的背影，說了一句：「這個人……」沒有說完。',
    ],
    zhugeijin: [
        '諸葛瑾去了，回來的時候臉上帶著一種他特有的表情——說清楚了，但你不確定他說清楚了什麼。\n\n你問他說了什麼，他說：「我說了……」他停頓，「我說了這件事大概是有一些理解上的出入，主公大概也是從好的方向出發，只是這個方向大概跟都督的出發點大概有些不同，大概……」\n\n你說：「子瑜，說清楚一點。」\n\n他說：「主公說知道了。」\n\n你說：「就這樣？」\n\n他說：「主公還說……」停頓，「他說，子瑜你每次說話都繞好幾圈，要是你弟弟說話也這樣，荊州早拿下了。」\n\n你沉默了一下，說：「然後呢？」\n\n諸葛瑾說：「然後主公笑了一下，說算了，那件事不說了。——主公說算了，我就告訴都督說好了。應該是說好了。大概是。」\n\n你說：「謝子瑜。」\n\n諸葛瑾說：「不謝，只是……都督，我弟弟那邊如果有什麼消息……」他停了一下，沒有繼續說。\n\n你說：「我知道了。」\n\n他說：「謝謝都督。」那個謝謝說得非常真誠，讓你對今天這件事的複雜程度又多了一層感受。',
    ],
    zhousu: [
        '周泰去了。\n\n他不是那種會說很多話的人，你讓他去，他就去，沒有問為什麼，沒有問怎麼說，只是點了點頭，轉身就走。\n\n他回來的時候，你問：「怎麼樣了？」\n\n他說：「好了。」\n\n你說：「你說了什麼？」\n\n他說：「我沒說什麼。我去了，站著，主公問我有什麼事，我讓他看了我的手臂。」他說的是臂上的傷疤，那是當年宣城之戰留下來的——孫權被困，周泰以一己之力護著他突出重圍，身上中了幾十刀，每一刀都有出處，每一刀孫權都知道是怎麼來的，因為那是他親眼看著的。（在東吳，展示傷疤是一種公認的論證方式，效力不亞於奏折。這個傳統大概是從孫堅那一代留下來的，以血肉說話，比文書更直接，比言語更有說服力。）\n\n「主公看完，說了什麼？」\n\n周泰說：「他說，幼平，孤知道了。」停頓，「然後他說算了。」\n\n你看著周泰，沒有說話。\n\n他也沒有說話。\n\n你們就這樣站了一會兒。有些事，不需要說，說了反而少了什麼。',
    ],
    luxun: [
        '陸遜去了，去得很平靜，回來也很平靜。\n\n他說：「說好了。主公不再追這件事了。」\n\n你說：「你說了什麼？」\n\n他說：「我分析了當前的軍事格局，說明為什麼現在不適合對都督的決策提出追責——理由是：第一，正值北方態勢微妙，任何影響主將心理狀態的行為都可能間接損害軍事判斷；第二，都督的聲望是江東水師士氣的一部分，削弱聲望等於削弱戰力；第三，那件事本身的因果鏈……」他停了一下，「我分析了大概半個時辰。」\n\n你說：「主公聽完什麼感想？」\n\n陸遜說：「他聽得很認真。然後問我：伯言，你為什麼替他說話？」\n\n你問：「你怎麼回答的？」\n\n「我說：」他停頓，「我說，臣不是替都督說話，臣是替此刻的江東說話。」\n\n你看著他，沉默了一下，說：「謝了。」\n\n陸遜說：「不謝。」停頓，「只是……都督，我說那些話，是今日的判斷。今日的判斷是對的，不代表往後的判斷也是同一個方向。都督明白我的意思。」\n\n你明白。他今天幫了你，但他告訴你他的立場是理性的，不是情分。下次如果情況不同，他會站在不同的地方。這種人是最難對付的，也是最有用的。',
    ],
};
const NPC_CANCEL_SCENE_IDX: Record<string, number> = {};

// 孫權的莫名猜忌——事件選擇後有機率觸發，皆為無緣無故的新三國風格猜忌
const PARANOIA_SCENES: string[] = [
    '你回到都督府，發現孫權派了個小宦官在門口等著，說主公問都督今日是否安好。你說安好。小宦官點頭，原路回去，你看著他走遠，心想，這是在問，還是在查。\n\n（【吳侯的不滿】+1——孫權沒找到他想找的東西，所以更不安了。）',

    '不知道誰，在孫權面前提了一句都督今日的表情比往常嚴肅了些。孫權沒說話，讓那個人退下，然後在案上翻了很久，找一份昨日的奏報對照，看了半天，說不出個所以然，但那種感覺就是消不掉。\n\n（【吳侯的不滿】+1——他什麼都沒找到，所以什麼都可疑。）',

    '張昭向孫權遞了一份本章，說的是今日你說的某句話。本章裡把那句話引用了，加了按語：「都督此言，是何用意？」孫權把那份本章看了三遍，沒有批，壓在書案底下，但他沒有忘。\n\n（【吳侯的不滿】+1——張昭遞折子是他的職責，孫權讀折子是他的習慣，你什麼都沒做，但折子的重量是真的。）',

    '孫權昨夜做了個夢，夢見旗幟在風裡飄，他說不清楚是哪個人的旗幟，但那面旗比他的大。他醒來之後沒有說這件事，只是第二天早上多看了你幾眼，看的方式讓你意識到不對，但你不知道哪裡不對。\n\n（【吳侯的不滿】+1——孫權連夢都要猜忌，這一點你可能永遠沒有辦法解決。）',

    '有傳言說都督在某個場合說了一句話，說的是什麼沒人說清楚，但傳到孫權那裡已經換了三個版本，每個版本都讓孫權皺了一下眉。孫權問左右：「這話你們聽說了嗎？」左右說沒有。孫權說：「那就算了。」但那個「算了」說的是這次，不是以後。\n\n（【吳侯的不滿】+1——傳言是這個地方最便宜的武器，用的人不需要簽名，傷的人沒有辦法追。）',

    '你今日離開某個地方的時候，步伐比往日快了三分。有人去孫權那裡說了這件事，孫權沉默了很久，說：「趕路去哪裡？」那個人說不知道。孫權說：「讓人留意著。」就這樣，沒有其他的命令。\n\n（【吳侯的不滿】+1——你走路的速度，在孫權這裡也是一份情報。）',

    '孫權今日突然問左右：「公瑾這個人，你們說，他心裡最在乎的是什麼？」沒有人敢回答。孫權自己說：「伯符啊。」說完沉默了很久，然後換了個話題，說起今日的奏報，像是什麼都沒說過。\n\n（【吳侯的不滿】+1——他知道答案，問的不是答案，是為了確認那個答案還在讓他難受。）',

    '你說的某句話，傳到孫權那裡，已經不是你說的那個意思了。你說「此役若勝，江東可安」，他聽到的是「此役若勝，都督可定」。這個改動很小，意思很不一樣。孫權把那個說法在心裡放了放，說：「讓人留意一下。」\n\n（【吳侯的不滿】+1——信息在傳遞的過程裡會長出新的形狀，那個形狀有時候比原版更有說服力。）',

    '孫權把今日議事的過程回想了一遍，回想到你說的某段話，停了一下，換了一個角度再想一遍，覺得有什麼不對勁，但說不清楚是哪裡。他把那段話寫下來，放在一個地方，說：「等等看。」\n\n（【吳侯的不滿】+1——那段話裡什麼問題都沒有，但孫權的等等看，從來都不是真的在等，是在找。）',

    '今日有個誰，在孫權面前說都督最近似乎心不在焉。孫權問：「怎麼說？」那個人說了個例子，那個例子是假的，但說得有鼻子有眼。孫權聽完，說：「孤知道了。」那個人走了，孫權一個人坐在那裡，想了半天，沒有說話。\n\n（【吳侯的不滿】+1——假的例子，真的不安，這個地方一直是這樣運作的。）',

    '孫權讓人查了一件很小的事，查的是你上週去了哪個地方，見了哪些人，說了什麼話。那個人查完，回來報告，說沒有什麼特別的。孫權說：「沒有特別的？」那個人說：「沒有。」孫權說：「那為什麼要讓我查？」停頓，「繼續查。」\n\n（【吳侯的不滿】+1——他不知道在查什麼，但查這件事本身讓他安心，所以要繼續查。）',

    '孫權今日在朝上說了一句話，說的是江東的兵馬應該由誰統轄，說得很含糊，但在場的人都聽出了那句話的方向。你聽出來了，但沒有說話。孫權說完，看了你一眼，看的方式讓你意識到那句話就是說給你聽的。\n\n（【吳侯的不滿】+1——你沒有說話，所以他不知道你有沒有聽出來；他不知道，所以他更不安了。）',

    '有個小宦官帶話過來，說主公問都督最近是否有練劍。你說有。小宦官說，主公說「多練練，對身體好」。你把那句話在心裡轉了一下，想不清楚那句話是關心你還是讓你把精力放在劍上而不是其他地方。\n\n（【吳侯的不滿】+1——「對身體好」這四個字可以讀出很多種意思，但孫權說話從來不只有一層。）',

    '今日你說的某件事被人記下來，記下來之後送去給孫權看，孫權看完之後讓人把那個記錄存起來。他沒有說要做什麼，只是存著。那個存著的動作本身，讓你覺得今天少了一點什麼。\n\n（【吳侯的不滿】+1——被記錄，被存放，被等著的感覺，比被直接問話更讓人說不清楚如何應對。）',

    '孫權今日難得什麼事都沒說，只是在一次路過的時候，停下來，看了你一眼，說：「公瑾，你看起來累了。」然後繼續走，沒有等你回答。你站在那裡，想了很久，不知道那句話是觀察，是關心，還是某種提醒。\n\n（【吳侯的不滿】+1——一句「你看起來累了」，在這個地方，可以是很多種意思。你選不出一個讓自己安心的解讀。）',
];

export class GameEngine {
    private state: GameState;
    private cards: Record<string, CardDef>;
    private events: Record<string, EventDef>;
    private endings: Record<string, EndingDef>;
    private config: VariableConfig;
    private npcs: Record<string, NpcDef>;
    private locations: Record<string, LocationDef>;
    private listeners: Array<(state: GameState) => void> = [];

    constructor(
        cards: Record<string, CardDef>,
        events: Record<string, EventDef>,
        endings: Record<string, EndingDef>,
        config: VariableConfig,
        npcs: Record<string, NpcDef> = {},
        locations: Record<string, LocationDef> = {}
    ) {
        this.cards = cards;
        this.events = events;
        this.endings = endings;
        this.config = config;
        this.npcs = npcs;
        this.locations = locations;
        this.state = this.createInitialState();
    }

    getNpcs(): Record<string, NpcDef> { return this.npcs; }
    getLocations(): Record<string, LocationDef> { return this.locations; }

    private createInitialState(): GameState {
        const counters: Record<string, number> = {};
        for (const [key, def] of Object.entries(this.config.counters)) counters[key] = def.initial ?? 0;
        return {
            round: 0,
            generation: 1,
            hand: [CARD_KILLING],
            counters,
            flags: { ...this.config.flags },
            activeEvents: [],
            log: [],
            phase: 'idle',
            currentEvent: null,
            currentSettlementIndex: 0,
            pendingChoice: null,
            ending: null,
            currentLocation: null,
            recruitedNpcs: [],
            npcUsed: [],
        };
    }

    onChange(fn: (state: GameState) => void) { this.listeners.push(fn); }
    private emit() { for (const fn of this.listeners) fn({ ...this.state }); }
    getState(): GameState { return { ...this.state }; }

    start() {
        this.log('歡迎來到《吳侯的遊戲》。');
        const startEvent = Object.values(this.events).find(e => e.auto_start);
        if (startEvent) this.triggerEvent(startEvent.id);
        this.emit();
    }

    private log(msg: string) {
        this.state.log.push(msg);
        if (this.state.log.length > 200) this.state.log.splice(0, 50);
    }

    private countCard(id: number): number {
        return this.state.hand.filter(c => c === id).length;
    }

    private syncDerivedCounters() {
        this.state.counters['suspicion'] = this.countCard(CARD_SUSPICION);
        this.state.counters['dissatisfaction'] = this.countCard(CARD_DISSATISFACTION);
    }

    private addCard(cardId: number) {
        const card = this.cards[String(cardId)];
        if (!card) return;

        if (card.type === 'negative' && card.stack_limit) {
            const count = this.countCard(cardId);
            if (count + 1 >= card.stack_limit && card.on_max_stack) {
                this.state.hand = this.state.hand.filter(id => id !== cardId);
                this.log(`【${card.name}】已堆疊至上限，自動合成……`);
                this.addCard(card.on_max_stack.add_card);
                this.syncDerivedCounters();
                return;
            }
        }

        if (card.is_only && this.state.hand.includes(cardId)) return;
        this.state.hand.push(cardId);
        this.log(`獲得卡牌：【${card.name}】`);
        this.syncDerivedCounters();

        this.checkBingian();
    }

    private removeCard(cardId: number) {
        const idx = this.state.hand.indexOf(cardId);
        if (idx !== -1) {
            this.state.hand.splice(idx, 1);
            this.syncDerivedCounters();
        }
    }

    private removeCards(cardId: number, requested: number, label: string) {
        const count = Math.min(requested, this.countCard(cardId));
        for (let i = 0; i < count; i++) this.removeCard(cardId);
        if (count > 0) this.log(`消除 ${count} 張【${label}】`);
    }

    private canUseCard(cardId: number): boolean {
        return this.state.phase === 'idle' && this.state.hand.includes(cardId);
    }

    private checkBingian() {
        const suspCount = this.countCard(CARD_SUSPICION);
        if (suspCount >= 7 && !this.state.flags['bingian_triggered']) {
            this.state.flags['bingian_triggered'] = true;
            this.log('\n猜忌已滿七張！下一事件將觸發【兵諫】——');
            this.state.activeEvents.unshift('E010');
        }
    }

    private applyEffect(effect: EventEffect) {
        if (effect.prompt) this.log(effect.prompt);
        if (effect.tips_text) this.log(effect.tips_text);

        if (effect.add_card !== undefined) {
            const ids = Array.isArray(effect.add_card) ? effect.add_card : [effect.add_card];
            for (const id of ids) this.addCard(id);
        }
        if (effect.remove_card !== undefined) {
            const ids = Array.isArray(effect.remove_card) ? effect.remove_card : [effect.remove_card];
            for (const id of ids) this.removeCard(id);
        }

        for (const [key, val] of Object.entries(effect)) {
            if (key.startsWith('counter+') && typeof val === 'number') {
                this.modCounter(key.slice(8), val);
            }
            if (key.startsWith('counter-') && typeof val === 'number') {
                this.modCounter(key.slice(8), -val);
            }
        }

        if (effect.set_flag) {
            for (const [k, v] of Object.entries(effect.set_flag)) {
                this.state.flags[k] = v as boolean;
            }
        }

        if (effect.slander_tick) {
            // 魅力減緩讒言：每4點魅力減少1點讒言累積
            const charmReduction = Math.floor(this.getCounter('charm') / 4);
            const actualTick = Math.max(0, effect.slander_tick - charmReduction);
            if (actualTick > 0) {
                this.modCounter('slander', actualTick);
                if (charmReduction > 0 && actualTick < effect.slander_tick) {
                    this.log(`【魅力】化解了 ${charmReduction} 點讒言。`);
                }
                if (this.getCounter('slander') >= 5) {
                    this.addCard(CARD_DISSATISFACTION);
                    this.modCounter('slander', -5);
                    this.log('讒言積累觸發：獲得【吳侯的不滿】');
                }
            } else if (charmReduction > 0) {
                this.log('【魅力】完全化解了這次讒言。');
            }
        }

        if (effect.physique_cost) {
            const cost = effect.physique_cost;
            const current = this.getCounter('physique');
            if (current === 0) {
                // 體魄耗盡仍強行出征，引發舊傷
                this.addCard(CARD_DISSATISFACTION);
                this.log('【體魄耗盡】帶傷強撐，舊傷發作，引發【吳侯的不滿】。');
            } else {
                this.modCounter('physique', -cost);
                if (this.getCounter('physique') === 0) {
                    this.log('【體魄告警】你的體力已到極限，再戰恐生大病。');
                }
            }
        }

        if (effect.remove_suspicion) this.removeCards(CARD_SUSPICION, effect.remove_suspicion, '主公的猜忌');
        if (effect.remove_dissatisfaction) this.removeCards(CARD_DISSATISFACTION, effect.remove_dissatisfaction, '吳侯的不滿');

        if (effect.event_on) {
            for (const eid of effect.event_on) this.state.activeEvents.push(eid);
        }

        if (effect.generation_up) {
            this.state.generation++;
            this.state.counters['generation'] = this.state.generation;
            const genMap = this.config.generation_map as Record<string, { name: string }> | undefined;
            const newGen = genMap?.[String(this.state.generation)];
            if (newGen) this.log(`\n── 世代更迭：現在由【${newGen.name}】執掌江東大局 ──`);
        }

        if (effect.recruit_npc) {
            const ids = Array.isArray(effect.recruit_npc) ? effect.recruit_npc : [effect.recruit_npc];
            for (const id of ids) this.recruitNpc(id);
        }
    }

    private recruitNpc(id: string) {
        if (this.state.recruitedNpcs.includes(id)) return;
        const npc = this.npcs[id];
        if (!npc) return;
        if (npc.death_flag && this.state.flags[npc.death_flag]) return;
        this.state.recruitedNpcs.push(id);
        const recruitText = (npc as NpcDef & { recruit_text?: string }).recruit_text;
        const intro = recruitText ? `\n${recruitText}` : '';
        this.log(`\n── 新人物加入陣容：【${npc.name}】${npc.title} ──${intro}`);
    }

    private autoRecruitNpcs() {
        for (const [id, npc] of Object.entries(this.npcs)) {
            if (!npc.recruit_round) continue;
            if (npc.generation_min && this.state.generation < npc.generation_min) continue;
            if (npc.recruit_location) {
                // Location-gated: join when player first visits their home location at or after recruit_round
                if (npc.recruit_location !== this.state.currentLocation) continue;
                if (this.state.round < npc.recruit_round) continue;
            } else {
                // Immediate: join on exactly that round regardless of location
                if (npc.recruit_round !== this.state.round) continue;
            }
            this.recruitNpc(id);
        }
    }

    private modCounter(name: string, delta: number) {
        if (!(name in this.state.counters)) this.state.counters[name] = 0;
        this.state.counters[name] = Math.max(0, this.state.counters[name] + delta);
    }

    private getCounter(name: string): number {
        return this.state.counters[name] ?? 0;
    }

    // 縱欲牌：僅第一世代（周瑜）可使用；只能直接使用於孫權（npcId 必須為空）
    useIndulgeCard(npcId?: string) {
        if (!this.canUseCard(CARD_INDULGE)) return;
        // 非周瑜世代無法使用
        if (this.state.generation !== 1) {
            this.log('\n【縱欲牌】此道已封閉。孫權與你之間，沒有那種說不清的東西了。');
            return;
        }
        this.removeCard(CARD_INDULGE);
        // 誤用於其他人物：孫權暴怒，爆七張主公的猜忌
        if (npcId && this.npcs[npcId]) {
            for (let i = 0; i < 7; i++) this.addCard(CARD_SUSPICION);
            this.log(`\n孫權聽說了這件事。他什麼都沒說，你的手牌裡多了七張【主公的猜忌】。`);
            this.emit();
            return;
        }
        if (this.countCard(CARD_SUSPICION) === 0) {
            this.log('\n【縱欲牌】已用，但目前無猜忌可消。');
            this.emit();
            return;
        }
        this.removeCards(CARD_SUSPICION, 1, '主公的猜忌');
        this.state.flags['bingian_triggered'] = false;
        // 孫權的扭曲執念——每次輪替一段敘事
        const idx = (this.state.counters['indulge_count'] ?? 0) % INDULGE_SCENES.length;
        this.state.counters['indulge_count'] = (this.state.counters['indulge_count'] ?? 0) + 1;
        this.log('\n' + INDULGE_SCENES[idx]);
        this.emit();
    }

    // 奢靡牌：借人物之手消除一張吳侯的不滿（附輪替敘事）
    useExtravaganceCard(npcId?: string) {
        if (!this.canUseCard(CARD_EXTRAVAGANCE) || this.countCard(CARD_DISSATISFACTION) === 0) return;
        if (npcId && this.state.npcUsed.includes(npcId)) return;
        this.removeCard(CARD_EXTRAVAGANCE);
        this.removeCards(CARD_DISSATISFACTION, 1, '吳侯的不滿');
        const npc = npcId ? this.npcs[npcId] : null;
        if (npc) this.state.npcUsed.push(npcId!);
        const idx = (this.state.counters['extravagance_count'] ?? 0) % EXTRAVAGANCE_SCENES.length;
        this.state.counters['extravagance_count'] = (this.state.counters['extravagance_count'] ?? 0) + 1;
        this.log('\n' + EXTRAVAGANCE_SCENES[idx]);
        this.emit();
    }

    // 將負面牌直接拖放至人物：直接消除（消耗人物精力，附 NPC 特定敘事）
    cancelViaNpc(npcId: string, cardId: number) {
        if (this.state.phase !== 'idle') return;
        if (this.state.npcUsed.includes(npcId)) return;
        const npc = this.npcs[npcId];
        if (!npc) return;
        const cardType = cardId === CARD_SUSPICION ? 'suspicion' :
                         cardId === CARD_DISSATISFACTION ? 'dissatisfaction' : null;
        if (!cardType || !npc.cancels?.includes(cardType as 'suspicion' | 'dissatisfaction')) return;
        if (!this.state.hand.includes(cardId)) return;
        this.removeCard(cardId);
        this.state.npcUsed.push(npcId);
        // NPC 特定敘事輪替
        const scenes = NPC_CANCEL_SCENES[npcId];
        if (scenes && scenes.length > 0) {
            const idx = (NPC_CANCEL_SCENE_IDX[npcId] ?? 0) % scenes.length;
            NPC_CANCEL_SCENE_IDX[npcId] = (NPC_CANCEL_SCENE_IDX[npcId] ?? 0) + 1;
            this.log('\n' + scenes[idx]);
        } else {
            const label = cardType === 'suspicion' ? '主公的猜忌' : '吳侯的不滿';
            this.log(`\n【${npc.name}】出面周旋，消解一張【${label}】。`);
        }
        // 消除負面牌消耗聲望（縱欲牌路徑走另一方法，此處不受影響）
        const authCost = cardType === 'suspicion' ? 2 : 1;
        this.modCounter('authority', -authCost);
        this.log(`（你以聲望換取轉圜——權勢 -${authCost}）`);
        // 部分人物（如魯肅）使用後會積累讒言
        if ((npc as NpcDef & { slander_on_use?: number }).slander_on_use) {
            this.modCounter('slander', (npc as NpcDef & { slander_on_use?: number }).slander_on_use!);
            if (this.getCounter('slander') >= 5) {
                this.addCard(CARD_DISSATISFACTION);
                this.modCounter('slander', -5);
                this.log('讒言積累觸發：獲得【吳侯的不滿】');
            }
        }
        this.emit();
    }

    useConquestCard() {
        if (!this.canUseCard(CARD_CONQUEST)) return;
        this.removeCard(CARD_CONQUEST);
        this.modCounter('authority', 1);
        const authVal = this.getCounter('authority');
        const conquestNarrative = [
            `你把那份軍報壓在書案上，看了一遍，確認沒有問題，蓋上印，讓信使送出去。\n\n城拿下了。不是最難的一仗，但也不是容易的。你在這個地方花了比預計更多的時間，損了比預計更多的人，但最後的結果是對的。\n\n你讓人統計了傷亡，讓人安置了降兵，讓人清點了糧草。等這些都做完，天快黑了，你站在城樓上看了一眼往北的方向，然後下去，吃飯，睡覺。\n\n江東的版圖又寬了一點。你的名字又被寫進了某人的記憶裡，他記著的那些事，不知道是喜是憂。\n\n當前權勢：${authVal}`,
            `消息傳回建業的時候，孫權在議事廳裡，聽完，沉默了片刻，說：「公瑾又贏了。」\n\n他說這話的時候，旁邊的人沒有一個說話——那個沉默說明他們都聽出了那個「又」字裡面有什麼。是驕傲，是安心，還是某種說不清楚的東西，每個人自己判斷。\n\n你這邊沒有收到任何消息。你繼續做你的事，安排下一步，把剛拿到的東西守好。\n\n三天後，有個小宦官帶著孫權的一張便條到了你面前，說：「主公讓小的問都督，近來身體如何。」\n\n你說：「回主公，都督無恙。」\n\n當前權勢：${authVal}`,
        ];
        const cidx = (this.state.counters['conquest_narrative_idx'] ?? 0) % conquestNarrative.length;
        this.state.counters['conquest_narrative_idx'] = (this.state.counters['conquest_narrative_idx'] ?? 0) + 1;
        this.log('\n' + conquestNarrative[cidx]);
        this.checkEndings();
        this.emit();
    }

    private dequeueNextEvent() {
        if (this.state.activeEvents.length === 0) {
            this.checkEndings();
            return;
        }
        const nextId = this.state.activeEvents.shift()!;
        this.triggerEvent(nextId);
    }

    triggerEvent(eventId: string) {
        const event = this.events[eventId];
        if (!event) { this.log(`[缺少事件: ${eventId}]`); return; }
        this.state.currentEvent = event;
        this.state.currentSettlementIndex = 0;
        this.state.phase = 'event';
        this.log(`\n── ${event.name} ──`);
        this.processCurrentSettlement();
    }

    private processCurrentSettlement() {
        const event = this.state.currentEvent;
        if (!event) return;

        const settlement = event.settlement[this.state.currentSettlementIndex];
        if (!settlement) { this.endEvent(); return; }

        if (settlement.tips_text) this.log(settlement.tips_text);

        const action = settlement.action;

        if (action.confirm) {
            this.state.pendingChoice = { type: 'confirm', data: action.confirm, settlementAction: action };
            this.emit();
            return;
        }
        if (action.option) {
            // 過濾需要特定屬性才能解鎖的選項
            const wisdom = this.getCounter('wisdom');
            const charm = this.getCounter('charm');
            const physique = this.getCounter('physique');
            const filteredItems = action.option.items.filter(item => {
                if ((item.require_wisdom ?? 0) > wisdom) return false;
                if ((item.require_charm ?? 0) > charm) return false;
                if ((item.require_physique ?? 0) > physique) return false;
                return true;
            });
            const filteredOption = { ...action.option, items: filteredItems };
            this.state.pendingChoice = { type: 'option', data: filteredOption, settlementAction: action };
            this.emit();
            return;
        }

        this.applyEffect(action as EventEffect);
        this.state.currentSettlementIndex++;
        this.processCurrentSettlement();
    }

    resolveConfirm(confirmed: boolean) {
        const pending = this.state.pendingChoice;
        if (!pending || pending.type !== 'confirm') return;
        this.state.pendingChoice = null;

        const action = pending.settlementAction;
        if (confirmed && action.success) this.applyEffect(action.success);
        else if (!confirmed && action.failed) this.applyEffect(action.failed);

        this.state.currentSettlementIndex++;
        this.processCurrentSettlement();
        this.emit();
    }

    resolveOption(tag: string) {
        const pending = this.state.pendingChoice;
        if (!pending || pending.type !== 'option') return;
        this.state.pendingChoice = null;

        const action = pending.settlementAction;
        if (action.cases?.[tag]) this.applyEffect(action.cases[tag]);

        // 孫權的莫名猜忌：每次做選擇後有 55% 機率觸發——他總能找到理由不安
        if (Math.random() < 0.55) this.triggerParanoia();

        this.state.currentSettlementIndex++;
        this.processCurrentSettlement();
        this.emit();
    }

    private triggerParanoia() {
        const idx = (this.state.counters['paranoia_scene_idx'] ?? 0) % PARANOIA_SCENES.length;
        this.state.counters['paranoia_scene_idx'] = (this.state.counters['paranoia_scene_idx'] ?? 0) + 1;
        this.addCard(CARD_DISSATISFACTION);
        this.log('\n' + PARANOIA_SCENES[idx]);
    }

    private endEvent() {
        const ev = this.state.currentEvent;
        if (ev?.location) {
            this.state.flags[`event_done_${ev.id}`] = true;
        }
        this.state.currentEvent = null;
        this.state.phase = 'idle';
        this.state.currentLocation = null;   // reset → triggers location select screen
        this.dequeueNextEvent();
        this.emit();
    }

    // Called by UI when player selects a location
    goToLocation(locationId: string) {
        if (this.state.phase !== 'idle') return;
        const loc = this.locations[locationId];
        this.state.currentLocation = locationId;
        this.state.round++;
        this.state.counters['round'] = this.state.round;
        this.state.counters['generation'] = this.state.generation;
        this.log(`\n═══ 第 ${this.state.round} 日 ═══`);
        if (loc) this.log(`── 前往【${loc.name}】 ──`);

        this.state.npcUsed = [];
        this.autoRecruitNpcs();

        // 【權勢過盛】：authority >= 7 時孫權每回合自動增加猜忌
        if (this.getCounter('authority') >= 7 && this.state.generation === 1) {
            this.addCard(CARD_SUSPICION);
            this.log('【權勢過盛】功高震主——孫權今日多了一分疑心。');
        }

        for (const event of Object.values(this.events)) {
            if (this.shouldTrigger(event, locationId)) this.state.activeEvents.push(event.id);
        }

        this.dequeueNextEvent();
        if (this.state.phase === 'idle') {
            this.state.currentLocation = null;
        }
        this.emit();
    }

    // Legacy fallback (no location)
    nextRound() {
        this.goToLocation(this.state.currentLocation ?? 'headquarters');
    }

    private shouldTrigger(event: EventDef, locationId?: string): boolean {
        if (event.location && event.location !== locationId) return false;
        if (event.auto_start) return false;

        const on = event.on;
        const doneFlag = `event_done_${event.id}`;

        // Location-locked events: allow a ±0–3 round window so players don't miss by one turn
        if (event.location) {
            if (this.state.flags[doneFlag]) return false;
            if (on['round_every']) return true;
            if (on['round_once']) {
                const t = on['round_once'];
                return this.state.round >= t && this.state.round <= t + 3;
            }
            if (on['round_interval']) {
                const interval = on['round_interval'];
                const offset = on['round_fixed'] ?? 0;
                return this.state.round >= offset && (this.state.round - offset) % interval === 0;
            }
            return false;
        }

        // 每回合觸發
        if (on['round_every']) return true;

        // 固定回合 + 間隔
        if (on['round_interval']) {
            const interval = on['round_interval'];
            const offset = on['round_fixed'] ?? 0;
            return this.state.round >= offset && (this.state.round - offset) % interval === 0;
        }

        // 一次性固定回合
        if (on['round_once']) {
            return this.state.round === on['round_once'] && !this.state.flags[doneFlag];
        }

        return false;
    }

    private checkEndings() {
        if (this.state.phase !== 'idle') return;
        for (const ending of Object.values(this.endings)) {
            if (ending.locked) continue;
            if (this.matchCondition(ending.condition)) {
                this.state.phase = 'over';
                this.state.ending = ending;
                this.log(`\n══ 結局：【${ending.name}】 ══`);
                this.log(ending.sub_name);
                return;
            }
        }
    }

    private matchCondition(condition: Record<string, unknown>): boolean {
        if (Object.keys(condition).length === 0) return false;
        for (const [key, val] of Object.entries(condition)) {
            if (key.startsWith('counter.')) {
                // key format: "counter.name>=" or "counter.name="
                const rest = key.slice(8);
                let name: string, op: string;
                if (rest.endsWith('>=')) { name = rest.slice(0, -2); op = '>='; }
                else if (rest.endsWith('=')) { name = rest.slice(0, -1); op = '='; }
                else { name = rest; op = '='; }
                const cur = this.getCounter(name);
                if (op === '>=' && cur < (val as number)) return false;
                if (op === '=' && cur !== (val as number)) return false;
            } else if (key.startsWith('flag.')) {
                if (this.state.flags[key.slice(5)] !== val) return false;
            } else if (key === 'card_count_gte') {
                const { id, count } = val as { id: number; count: number };
                if (this.countCard(id) < count) return false;
            }
        }
        return true;
    }

    getCardDef(id: number): CardDef | undefined { return this.cards[String(id)]; }
}
