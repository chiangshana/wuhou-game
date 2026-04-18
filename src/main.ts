import { GameEngine } from './engine/GameEngine.js';
import { renderUI } from './ui/render.js';
import { showTutorial } from './ui/tutorial.js';

async function loadJson(path: string) {
    const res = await fetch(path);
    if (!res.ok) throw new Error(`Failed to load ${path}: ${res.status}`);
    return res.json();
}

async function main() {
    const [cards, tags, variableConfig, endings, npcs, locations] = await Promise.all([
        loadJson('/config/cards.json'),
        loadJson('/config/tag.json'),
        loadJson('/config/variable.json'),
        loadJson('/config/over.json'),
        loadJson('/config/npcs.json'),
        loadJson('/config/locations.json'),
    ]);
    void tags;

    const eventIds = [
        'E001_lingtang',
        'E002_quanli_youxi',
        'E003_tuixin_zhibo',
        'E004_zhili_jiaye',
        'E005_chibi',
        'E006_nanjun',
        'E007_suiquan_chat',
        'E008_wuhou_caiji',
        'E009_tianlun',
        'E010_bingian',
        'E011_kongming_lai',
        'E012_kulou_huanggai',
        'E013_pangтong',
        'E014_jie_jinzhou',
        'E015_meiren_ji',
        'E016_zumu_gui',
        'E017_moumian',
        'E018_lianhuan_mao',
        'E019_guamu',
        'E020_yejing',
        'E021_siqizhuyou',
        'E022_ikea',
        'E023_bingfa',
        'E024_pingxing_jingzhou',
        'E025_caochuan_jianjian',
        'E026_ji_dongfeng',
        'E027_cao_mi_xin',
        'E028_huarong_dao',
        'E029_jingzhou_yi_qi',
        'E030_xi_chuan_zhi_ji',
        'E031_peifu_ren',
        'E032_xiao_qiao',
        'E033_zhong_jian',
        'E034_ba_qiu',
        'E035_lushu_jiren',
        // E036 retired — content merged into E046
        'E037_dandao_fuhui',
        'E038_sunquan_quanxue',
        'E039_lushu_zhisi',
        'E040_baiyi_dujiang',
        'E041_guanyu_maicheng',
        'E042_zhangyao_jian',
        'E043_shufang_yedu',
        'E044_jiufang_muyou',
        'E045_kongming_ji_zhiyu',
        'E046_jiang_shang_fenghuo',
        'E047_zhiyu_zhongjian',
        'E048_er_fen_tian_xia',
        'E049_sunquan_huanfu',
        'E050_san_jun_xian_duo',
        'E051_liubei_ru_wu',
        'E052_jiang_shang_jiaoling',
        'E053_zhangjun_ye_wen',
        'E054_jiusi_outing',
        'E055_ling_tong_bao_yuan',
        'E056_chibi_hou_jin',
        'E057_nanjun_jiu_zhan',
        'E058_qinggong_jiuguan',
        'E059_jiulou_muyin',
        'E060_xizhen_yemou',
        'E061_nanjun_chul_ling',
        'E062_gong_zhong_wu_shi',
        'E063_shufang_yezhu',
        'E064_jingzhou_tuji',
        'E065_nanjun_jiushuo',
        'E066_jingzhou_chuanyan',
        'E067_jiuguan_yanshui',
        'E068_kongxian_yidu',
        'E069_jiang_bian_xun_zhan',
        'E070_yiling_qianxi',
        'E071_gong_zhong_xi_ri',
        'E072_jiupu_huaijiu',
        'E073_zhanzhong_wenzhuang',
        'E074_gong_zhong_yi_jian',
        'E075_jiuguan_laoke',
        'E076_zhanzhong_zili',
        'E077_zhanzhong_qingcheng',
        'E078_gong_zhong_wan_nian',
        'E079_shuishi_dianjiao',
        'E080_shenye_yutu',
        'E081_qingbao_zhengli',
        'E082_anjian_jiushi',
        'E083_dengxia_tumou',
        'E084_ziyan_xishu',
        'E085_ye_du_bingfa',
        'E086_xingye_mouan',
        'E087_shifang_luanxiang',
        'E088_jiusi_yingxiong',
        'E089_sheng_hou_shifang',
        'E090_jingzhou_jiuke',
        'E091_xinglu_nan',
        'E092_shufang_chuyou',
        'E093_shufang_kewen',
        'E094_shufang_qiuse',
        'E095_mengmeng_wenan',
        'E096_mengmeng_yeying',
        'E097_wuguotai_zhao',
        'E098_wuguotai_nanjun',
        'E099_riverside_jingying',
    ];

    const eventFiles = await Promise.all(
        eventIds.map(id => loadJson(`/config/event/${id}.json`))
    );

    const events: Record<string, unknown> = {};
    for (const ev of eventFiles) {
        events[(ev as { id: string }).id] = ev;
    }

    const engine = new GameEngine(cards, events as never, endings, variableConfig, npcs as never, locations as never);
    renderUI(engine);
    engine.onChange(() => renderUI(engine));
    await showTutorial();
    engine.start();
}

main().catch(err => {
    document.body.innerHTML = `<div style="padding:40px;color:#c04040;font-family:monospace">
        <div>載入失敗</div><pre>${err}</pre>
    </div>`;
});
