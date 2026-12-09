// ==UserScript==
// @name         FMInside FM27 球员数据库简体中文
// @namespace    https://fminside.net/
// @version      1.4.3
// @description  汉化 FM27 球员资料、搜索和比较页的固定标签，为位置缩写补充中文提示。
// @homepageURL  https://github.com/JoJoWuBeBetter/fminside-fm27-zh-cn
// @supportURL   https://github.com/JoJoWuBeBetter/fminside-fm27-zh-cn/issues
// @updateURL    https://raw.githubusercontent.com/JoJoWuBeBetter/fminside-fm27-zh-cn/main/fminside-fm27-zh-cn.user.js
// @downloadURL  https://raw.githubusercontent.com/JoJoWuBeBetter/fminside-fm27-zh-cn/main/fminside-fm27-zh-cn.user.js
// @match        https://fminside.net/players*
// @match        https://www.fminside.net/players*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const pathname = location.pathname;
  if (!/^\/players(?:\/|$)/.test(pathname)) return;
  const profilePage = /^\/players\/9-fm-27\/[^/]+\/?$/.test(pathname);
  const compareRoute = /^\/players\/compare\/?$/.test(pathname);
  const comparePage = compareRoute && new URLSearchParams(location.search).get('db_id') === '9';
  if (compareRoute && !comparePage) return;

  const databaseSelector = '#sidebar select[name="database_version"]';
  const chineseFontMarker = 'data-fminside-zh-font';
  let main;

  // 术语参考 https://footballmanager.sega.com/zh-cn/info/details/000195.html 及同系列的 000221、000273。
  // 属性另参考 FM27 简中实机截图：https://m.dongqiudi.com/article/6643044.html
  // 以及 https://playgm.cc/forum.php?mod=viewthread&tid=986900 的属性测试。
  const gameTerms = {
    'technical': '技术', 'mental': '精神', 'physical': '身体',
    'goalkeeping': '门将', 'set pieces': '定位球',
    'crossing': '传中', 'dribbling': '盘带', 'finishing': '射门',
    'first touch': '停球', 'heading': '头球', 'long shots': '远射',
    'marking': '盯人', 'passing': '传球', 'tackling': '抢断', 'technique': '技术',
    'aggression': '侵略性', 'anticipation': '预判', 'bravery': '勇敢',
    'composure': '镇定', 'concentration': '集中', 'decisions': '决断',
    'determination': '意志力', 'flair': '才华', 'leadership': '领导力',
    'off the ball': '无球跑动', 'positioning': '防守站位', 'teamwork': '团队合作', 'vision': '视野',
    'work rate': '工作投入', 'agility': '灵活', 'balance': '平衡',
    'acceleration': '爆发力', 'jumping reach': '弹跳', 'natural fitness': '体质',
    'pace': '速度', 'stamina': '耐力', 'strength': '强壮',
    'corners': '角球', 'free kick taking': '任意球', 'long throws': '界外球', 'penalty taking': '罚点球',
    'reflexes': '反应', 'handling': '手控球', 'one on ones': '一对一',
    'aerial reach': '制空范围', 'command of area': '指挥防守', 'communication': '沟通',
    'eccentricity': '神经指数', 'kicking': '大脚开球', 'punching (tendency)': '击球倾向',
    'rushing out (tendency)': '出击倾向', 'throwing': '手抛球',
    'consistency': '稳定性', 'important matches': '大赛发挥', 'injury proneness': '受伤倾向',
    'dirtiness': '肮脏程度', 'versatility': '多面性', 'adaptability': '适应性', 'ambition': '雄心',
    'controversy': '争议性', 'loyalty': '忠诚', 'pressure': '抗压能力', 'professionalism': '职业素养',
    'sportsmanship': '体育精神', 'temperament': '情绪控制',
    'in possession': '持球阶段', 'out of possession': '无球阶段',
  };

  const statDescriptions = {
    'crossing': '衡量球员从边路把球准确传到预定区域的能力。',
    'dribbling': '衡量球员带球跑动时对球的控制能力。',
    'finishing': '衡量球员获得射门机会时，把球射向预期目标的能力。',
    'first touch': '衡量球员接球时第一下触球的质量，以及能否把球停到便于下一步处理的位置。',
    'heading': '衡量球员用头触球并把球顶向预定方向的能力。',
    'long shots': '衡量球员在禁区外或距离球门较远时的射门能力。',
    'marking': '衡量球员盯住对手、限制其接球机会的能力。',
    'passing': '衡量球员把球准确传到预期位置的能力。',
    'tackling': '衡量球员在不犯规的情况下从对手脚下夺球的能力。',
    'technique': '衡量球员处理球时的基本功，体现在接球、盘带、传球、射门和凌空处理球等技术动作上。',
    'aggression': '衡量球员主动参与逼抢和身体对抗的倾向。',
    'anticipation': '衡量球员预判队友和对手下一步动作的能力。',
    'bravery': '衡量球员在可能受伤或承受碰撞时，是否仍愿意完成动作。',
    'composure': '衡量球员在压力下作决定或处理球时，保持冷静和动作稳定的能力。',
    'concentration': '衡量球员在比赛和训练中持续保持专注的能力。',
    'decisions': '衡量球员能否快速判断眼前有哪些选择，并选出合适的做法。',
    'determination': '衡量球员在比赛或训练中遇到困难、精神疲劳时，仍坚持完成动作并争取成功的意志。',
    'flair': '衡量球员持球时做出富有创造性、出乎对手预料的动作的能力。',
    'leadership': '衡量球员鼓舞和带动队友的能力。',
    'off the ball': '衡量球员在自己没有控球时，通过跑位接应、拉开空间或寻找机会的能力。',
    'positioning': '衡量对手控球时，球员能否及时站到合适的防守位置。',
    'teamwork': '衡量球员执行球队战术和指令、配合队友的能力。',
    'vision': '衡量球员持球时发现传球线路和其他可用机会的能力。',
    'work rate': '衡量球员愿意在比赛和训练中投入多少努力。',
    'acceleration': '衡量球员从起步加速到最高跑速所需时间的长短。',
    'agility': '衡量球员快速起步、急停和转身变向的能力。',
    'balance': '衡量球员在身体对抗或受到外力干扰时保持平衡的能力。',
    'jumping reach': '衡量球员起跳后头部所能达到的高度。',
    'natural fitness': '衡量球员维持体能底子和恢复体力的能力，体现在比赛间的恢复以及伤停或缺训后的体能恢复上。',
    'pace': '衡量球员在全速奔跑时能达到的最高速度。',
    'stamina': '衡量球员在比赛或训练中持续消耗体力时维持体能的能力。',
    'strength': '衡量球员在与对手进行身体对抗时所能施加的力量。',
    'corners': '衡量球员主罚角球时，把球送到预定区域的能力。',
    'free kick taking': '衡量球员主罚任意球时控制落点的能力，包括直接射门和传给队友。',
    'long throws': '衡量球员掷界外球时所能达到的距离和投掷质量。',
    'penalty taking': '衡量球员主罚点球时将球准确射向预定位置的能力。',
    'aerial reach': '衡量门将起跳争抢高球时，双手所能触及的高度。',
    'command of area': '衡量门将主动出击接管禁区内高球的倾向。',
    'communication': '衡量门将与后卫沟通、组织防线的能力。',
    'eccentricity': '衡量门将做出出人意料或带有风险的处理动作的倾向。',
    'handling': '衡量门将尝试接球时能否把球稳稳抱住。',
    'kicking': '衡量门将用脚将球开出时的质量和距离。',
    'one on ones': '衡量门将面对对手单刀时处理一对一局面的能力。',
    'punching (tendency)': '衡量门将面对来球时选择用拳击出而非抱住球的倾向。',
    'reflexes': '衡量门将对来球作出反应的速度，对扑救近距离射门尤其重要。',
    'rushing out (tendency)': '衡量门将离开门线封堵前锋，或抢先处理防线身后球的倾向。',
    'throwing': '衡量门将用手抛球时把球准确送给队友的能力。',
    'consistency': '衡量球员能否稳定发挥出自己的正常水平。',
    'important matches': '衡量球员在重要比赛和高压场合维持发挥的能力。',
    'injury proneness': '衡量球员受伤的倾向，数值越低越好。',
    'dirtiness': '衡量球员打擦边球或故意犯规的倾向，数值越低越好。',
    'versatility': '衡量球员适应陌生场上位置的能力。',
    'adaptability': '衡量球员适应新国家、文化和生活环境的能力。',
    'ambition': '衡量球员追求进步、参与竞争并力争达到更高水平的意愿。',
    'controversy': '衡量球员公开发表争议言论或卷入场外冲突的倾向，数值越低越好。',
    'loyalty': '衡量球员对所在俱乐部保持忠诚、愿意继续效力的倾向。',
    'pressure': '衡量球员应对场外期望和压力的能力。',
    'professionalism': '衡量球员对训练、自我提升和职业行为的态度。',
    'sportsmanship': '衡量球员重视公平竞赛、遵守体育道德的程度。',
    'temperament': '衡量球员在场上和场下控制情绪的能力。',
  };
  const statDescriptionsByTitle = new Map(Object.entries(statDescriptions).map(([name, description]) => [gameTerms[name], description]));

  // 覆盖 FMInside 两个战术阶段的职责选择器。较新的职责保留英文悬停提示以便对照。
  const roleTerms = {
    'goalkeeper': '门将', 'ball-playing goalkeeper': '出球型门将', 'no-nonsense goalkeeper': '稳健型门将',
    'line-holding goalkeeper': '留守型门将', 'sweeper keeper': '清道夫门将',
    'centre-back': '中后卫', 'advanced centre-back': '前插中后卫',
    'overlapping centre-back': '套边中后卫', 'ball-playing centre-back': '出球中后卫',
    'wide centre-back': '边中卫', 'no-nonsense centre-back': '稳健型中后卫',
    'covering centre-back': '补位型中后卫', 'stopping centre-back': '上抢型中后卫',
    'covering wide centre-back': '补位型边中卫', 'stopping wide centre-back': '上抢型边中卫',
    'full-back': '边后卫', 'inside full-back': '内收型边后卫',
    'holding full-back': '留守型边后卫', 'pressing full-back': '压迫型边后卫',
    'wing-back': '边翼卫', 'advanced wing-back': '前插边翼卫',
    'inside wing-back': '内收型边翼卫', 'playmaking wing-back': '组织型边翼卫',
    'holding wing-back': '留守型边翼卫', 'pressing wing-back': '压迫型边翼卫',
    'defensive midfielder': '后腰', 'half back': '拖后后腰',
    'deep-lying playmaker': '拖后组织核心', 'box-to-box midfielder': '全能中场',
    'box-to-box playmaker': '全能组织核心', 'screening defensive midfielder': '屏障型后腰',
    'pressing defensive midfielder': '压迫型后腰', 'dropping defensive midfielder': '回撤型后腰',
    'wide covering defensive midfielder': '边路补位型后腰',
    'central midfielder': '中前卫', 'wide central midfielder': '拉边中前卫',
    'midfield playmaker': '中场组织核心', 'channel midfielder': '肋部中场',
    'advanced playmaker': '前场组织核心', 'screening central midfielder': '屏障型中前卫',
    'pressing central midfielder': '压迫型中前卫', 'wide covering central midfielder': '边路补位型中前卫',
    'wide midfielder': '边前卫', 'tracking wide midfielder': '回防型边前卫',
    'wide outlet wide midfielder': '边路接应型边前卫',
    'winger': '边锋', 'inside winger': '内切型边锋', 'playmaking winger': '组织型边锋',
    'wide forward': '边前锋', 'inside forward': '内锋', 'tracking winger': '回防型边锋',
    'inside outlet winger': '内收接应型边锋', 'wide outlet winger': '边路接应型边锋',
    'attacking midfielder': '进攻型中场', 'free role': '前腰自由人', 'second striker': '影锋',
    'tracking attacking midfielder': '回防型前腰', 'central outlet attacking midfielder': '中路接应型前腰',
    'splitting outlet attacking midfielder': '拉边接应型前腰',
    'centre forward': '中锋', 'target forward': '站桩中锋', 'channel forward': '肋部前锋',
    'deep-lying forward': '拖后前锋', 'poacher': '抢点型前锋', 'false nine': '伪九号',
    'tracking centre forward': '回防型中锋', 'central outlet centre forward': '中路接应型中锋',
    'splitting outlet centre forward': '拉边接应型中锋',
  };

  const traitTerms = {
    'runs with ball down left': '沿左路带球突进', 'runs with ball down right': '沿右路带球突进',
    'runs with ball through the centre': '沿中路带球突进', 'gets into opposition area': '喜欢进入对方禁区',
    'moves into channels': '喜欢跑向空当', 'gets forward whenever possible': '有机会就前插',
    'likes to try to break offside trap': '喜欢反越位', 'arrives late in opposition area': '喜欢后排插上进攻',
    'stays back at all times': '总是留在后场', 'runs with ball often': '经常带球', 'runs with ball rarely': '很少带球',
    'cuts inside from both wings': '喜欢从两翼内切', 'comes deep to get ball': '回撤拿球',
    'hugs line': '喜欢贴边踢球', 'penalty box player': '禁区型球员',
    'cuts inside from left wing': '喜欢从左路内切', 'cuts inside from right wing': '喜欢从右路内切',
    'bring ball out of defence': '喜欢从后场带球推进', 'likes ball played into feet': '喜欢队友把球传到脚下',
    'plays short simple passes': '喜欢简单短传', 'tries killer balls often': '经常尝试传身后球',
    'plays no through balls': '避免尝试直塞', 'tries to play way out of trouble': '尝试控球摆脱困境',
    'plays one-twos': '喜欢二过一', 'dictates tempo': '控制比赛节奏',
    'tries long range passes': '尝试长距离传球', 'likes to switch ball to wide areas': '喜欢向边路大范围转移',
    'looks for pass rather than attempting to score': '倾向寻找传球机会', 'crosses early': '喜欢提早传中',
    'shoots from distance': '喜欢远射', 'shoots with power': '大力射门', 'places shots': '喜欢推射',
    'curls ball': '喜欢踢弧线球', 'likes to round keeper': '喜欢过掉门将', 'likes to lob keeper': '喜欢挑射门将',
    'attempts overhead kicks': '尝试倒钩射门', 'tries first time shots': '尝试不停球射门',
    'refrains from taking long shots': '很少尝试远射', 'dives into tackles': '喜欢倒地铲球',
    'does not dive into tackles': '避免倒地铲球', 'marks opponent tightly': '喜欢贴身盯防',
    'hits free kicks with power': '大力主罚任意球', 'tries long range free kicks': '尝试远距离任意球射门',
    'possesses long flat throw': '擅长大力掷平直界外球',
    'uses long throw to start counter attacks': '用手抛球发起反击',
    'demands to take free kicks': '要求主罚任意球', 'demands to take penalties': '要求主罚点球',
    'dwells on ball': '持球时间较长', 'avoids using weaker foot': '避免使用逆足',
    'knocks ball past opponent': '喜欢趟球过人', 'plays with back to goal': '喜欢背身拿球',
    'uses outside of foot': '喜欢用外脚背触球',
    'moves ball to right foot before dribble attempt': '尝试盘带前把球拨到右脚',
    'moves ball to left foot before dribble attempt': '尝试盘带前把球拨到左脚',
    'tries tricks': '尝试花哨动作', 'likes to beat opponent repeatedly': '喜欢反复过掉对手',
    'plays ball with feet': '喜欢用脚处理球', 'argues with officials': '喜欢与裁判争论', 'stops play': '喜欢停球观察',
    'winds up opponents': '喜欢挑衅对手', 'gets crowd going': '喜欢调动现场球迷情绪',
  };

  const labels = {
    'home': '首页', 'home/': '首页 /', 'players': '球员', 'players/': '球员 /',
    'player database': '球员数据库', 'fm database version': 'FM 数据库版本',
    'fm version': 'FM 版本', 'database version': '数据库版本', 'data patch': '数据补丁',
    'gender': '性别', 'male': '男子', 'female': '女子', 'name': '姓名',
    'unique id': '唯一 ID', 'club': '俱乐部', 'nationality': '国籍', 'league': '联赛',
    'top leagues': '热门联赛', 'all leagues': '全部联赛', 'no leagues found': '未找到联赛',
    'competition': '赛事', 'year': '年份', 'age': '年龄', 'date of birth': '出生日期',
    'positions': '位置', 'position': '位置', 'position familiarity': '位置熟悉度',
    'footedness': '惯用脚', 'weak foot': '逆足', 'height': '身高', 'caps / goals': '国家队出场 / 进球',
    'left': '左脚', 'right': '右脚', 'both': '双脚', 'both feet': '双脚',
    'contract': '合同', 'contract until': '合同到期', 'contract end': '合同到期',
    'contract expiry': '合同到期', 'wages': '工资', 'weekly wage': '周薪',
    'wage p/w': '周薪', 'value': '身价', 'unknown': '未知', 'source': '来源',
    'current ability': '当前能力', 'potential': '潜力', 'potential ability': '潜力',
    'attributes & roles': '属性与角色', 'attributes': '属性', 'roles': '角色',
    'more roles': '更多角色', 'tactical phase': '战术阶段', 'attribute scale': '属性量表',
    'player attributes and roles': '球员属性与角色', 'attribute profile': '属性概览',
    'player attribute profile': '球员属性概览', 'fminside score': 'FMInside 评分',
    'fminside estimate': 'FMInside 估值', 'more information': '更多信息',
    'find players for this role': '查找适合此角色的球员', 'open in role calculator': '在角色计算器中打开',
    'key': '关键', 'preferred': '优先', '(key)': '关键', '(preferred)': '优先',
    'preferred moves': '球员习惯', 'view all player preferred moves': '查看所有球员习惯',
    'all preferred moves': '全部球员习惯', 'movement & positioning': '跑动与站位',
    'passing & creation': '传球与机会创造', 'shooting': '射门',
    'technique & dribbling': '技术与盘带', 'behaviour': '行为', 'player tendencies': '球员倾向',
    'close preferred moves overview': '关闭球员习惯目录',
    'the complete fm preferred-move set, grouped by what each tendency affects on the pitch.':
      '按场上作用分组查看全部 FM 球员习惯。',
    'defending': '防守', 'attacking': '进攻', 'speed': '速度', 'aerial': '制空',
    'player info': '球员资料', 'info': '资料', 'hidden attributes': '隐藏属性',
    'members only': '会员专享', '1–20 scale': '1–20 量表', 'player profile': '球员概况',
    'inverse attribute: lower is better': '反向属性：数值越低越好', 'lower is better': '数值越低越好',
    'injury proneness, dirtiness and controversy are inverse attributes: lower is better. a dash means fm stores no fixed or structurally verifiable value for this player.':
      '受伤倾向、肮脏程度和争议性是反向属性，数值越低越好。短横线表示 FM 没有为这名球员记录可核实的固定数值。',
    'personality': '性格', 'career history': '职业生涯',
    'career history, most recent year first': '职业生涯，按年份从近到远',
    'apps': '出场', 'goals': '进球', 'recorded totals': '记录合计', 'loan': '租借',
    'show fewer seasons': '收起赛季', 'hide older seasons': '收起早期赛季', 'similar players': '相似球员',
    'add to shortlist': '加入球员名单', 'selected': '已选', 'compare': '比较',
    'compare players': '球员比较', 'comparison sections': '比较页导航', 'overview': '概览',
    'quick comparison': '快速比较', 'player radar': '球员雷达图', 'at a glance': '一览',
    'radar chart comparing selected players': '所选球员对比雷达图', 'radar chart values': '雷达图数值',
    'player': '球员', 'metric': '指标', 'attribute': '属性', 'attribute information': '属性说明',
    'ability (ca)': '当前能力（CA）', 'potential (pa)': '潜力（PA）', 'dynamic pa': '浮动潜力',
    'fminside rating plus raw 0–200 value': 'FMInside 评分及 0–200 原始数值',
    'dynamic potential is shown without a fixed raw value': '浮动潜力没有固定原始数值',
    'wage': '工资', 'preferred foot': '惯用脚', 'either': '双脚', 'role scores': '角色评分',
    'calculated from current attributes': '根据当前属性计算',
    'goalkeeper-only and outfield-only attributes show a dash where they do not apply.':
      '门将与非门将的专属属性在不适用时以短横线显示。',
    'only roles suitable for at least one selected player are shown. a dash means that role does not match that player’s accomplished or natural positions.':
      '仅列出至少一名所选球员适合的角色。短横线表示该角色与这名球员达到熟练或天生水平的位置不匹配。',
    'smart filters': '快捷筛选', 'wonderkids': '潜力新星', 'contract expiring': '合同即将到期',
    'free transfers': '可免签', 'best bargains': '高性价比', 'dynamic potential': '浮动潜力', 'fast paced': '速度快',
    'line': '位置分组', 'goalkeepers': '门将', 'defenders': '后卫', 'midfielders': '中场', 'attackers': '前锋',
    'player role': '球员角色', 'role': '角色', 'choose role': '选择角色', 'any role': '不限角色', 'clear role': '清除角色',
    'close role picker': '关闭角色选择', 'accomplished or natural': '熟练或天生', 'natural only': '仅天生',
    'no roles for this position in this phase.': '此位置在当前阶段没有可用角色。',
    'apply role': '应用角色', 'filter by attributes': '按属性筛选', 'choose attributes': '选择属性',
    'apply attributes': '应用属性筛选', 'clear all': '全部清除', 'cancel': '取消', 'apply': '应用',
    'at least': '至少', 'at most': '至多', 'close': '关闭', 'show more': '显示更多',
    'min age': '最低年龄', 'max age': '最高年龄', 'min ability': '最低能力', 'max ability': '最高能力',
    'min potential': '最低潜力', 'max potential': '最高潜力',
    'max. value': '最高身价', 'any value': '不限身价', 'max wage': '最高工资',
    'max. clause': '最高解约金', 'max. release clause': '最高解约金', 'any clause': '不限解约金',
    'general': '概览', 'active filters': '当前筛选', 'remove all': '清除筛选',
    'age from': '最低年龄', 'age to': '最高年龄',
    'select all loaded players': '选择已加载的所有球员', 'download fm27 shortlist': '下载 FM27 球员名单',
    'how to import this shortlist': '如何导入此球员名单', 'no players found': '未找到球员',
    'load more': '加载更多', 'load more players': '加载更多球员', 'loading…': '加载中…',
    'loading...': '加载中…', 'rating': '评分', 'popularity': '热度', 'likes': '点赞',
    'sell value': '转会估价', 'min. clause': '最低解约金',
    'sort by minimum release clause': '按最低解约金排序', 'estimated transfer value': '转会估价',
  };

  const columns = { rat: '能力', pot: '潜力', 'contr.': '合同', wage: '周薪', 'p/w': '', pop: '热度' };
  const positions = {
    gk: '门将', dl: '左后卫', dc: '中后卫', dr: '右后卫', wbl: '左边翼卫', wbr: '右边翼卫',
    dm: '后腰', ml: '左边前卫', mc: '中前卫', mr: '右边前卫',
    aml: '左边锋', amc: '前腰', amr: '右边锋', st: '前锋',
  };
  const positionLevels = {
    natural: '天生', accomplished: '熟练', competent: '称职',
    unconvincing: '不熟练', awkward: '生疏', ineffectual: '不擅长', unavailable: '不适合',
  };
  const skipText = [
    'script', 'style', 'svg', 'template', 'textarea', '[contenteditable]', '[role="option"]', 'datalist',
    '#sidebar .nations', '#sidebar .option a[value]', '#sidebar [data-league-name]',
  ].join(', ');
  const original = new Map();

  function lookup(dictionary, key) {
    return Object.hasOwn(dictionary, key) ? dictionary[key] : undefined;
  }

  function termKey(text) {
    return text.trim().replace(/\s+/g, ' ').toLowerCase();
  }

  function roleName(key) {
    const variant = key.match(/^(.*) \((wide|amc)\)$/);
    if (!variant) return lookup(roleTerms, key);
    const name = lookup(roleTerms, variant[1]);
    return name ? `${name}（${variant[2] === 'wide' ? '边路' : '前腰'}）` : undefined;
  }

  function translatedText(text, inHeader, inFilters) {
    const key = termKey(text);
    const exact = (inHeader ? lookup(columns, key) : undefined) ?? lookup(gameTerms, key) ??
      roleName(key) ?? lookup(traitTerms, key) ?? lookup(positionLevels, key) ?? lookup(labels, key);
    if (exact !== undefined) return exact;

    const parts = text.trim().match(/^([^:]+):(.*)$/s);
    if (parts) {
      const name = parts[1].trim().toLowerCase();
      const label = lookup(labels, name);
      if (label) {
        let value = parts[2];
        if (inFilters && name === 'attributes') {
          value = value.replace(/(^\s*|,\s*)([\w ()-]+?)(\s*[≥≤<>])/g, (all, space, term, sign) => {
            const translated = lookup(gameTerms, term.trim().toLowerCase());
            return translated ? `${space}${translated}${sign}` : all;
          });
        }
        if (inFilters && (name === 'role' || name === 'player role')) {
          value = roleName(termKey(value)) ?? lookup(gameTerms, termKey(value)) ?? value;
        }
        return `${label}：${value.trimStart()}`;
      }
    }

    const count = key.match(/^(\d[\d,.]*) (players?|selected|likes?|years?)$/);
    if (count) {
      const unit = { player: '名球员', selected: '项已选', like: '次点赞', year: '岁' }[count[2].replace(/s$/, '')];
      return `${count[1]} ${unit}`;
    }
    const seasons = key.match(/^show (\d+) more seasons?$/);
    if (seasons) return `再显示 ${seasons[1]} 个赛季`;
    const roles = key.match(/^(\d+) suitable roles?$/);
    if (roles) return `${roles[1]} 个适合的角色`;
    const removedPlayer = text.trim().match(/^Remove (.+) from comparison$/i);
    if (removedPlayer) return `将 ${removedPlayer[1]} 移出比较`;
    const dataVersion = key.match(/^data updated for fm\s*27 (\d+(?:\.\d+)+)$/);
    if (dataVersion) return `数据已更新至 FM 27 ${dataVersion[1]}`;
    return undefined;
  }

  function read(node, attribute) {
    return attribute ? node.getAttribute(attribute) : node.data;
  }

  function write(node, attribute, value) {
    if (!attribute) node.data = value;
    else if (value === null) node.removeAttribute(attribute);
    else node.setAttribute(attribute, value);
  }

  function localize(node, attribute, value) {
    if (value === undefined) return;
    const visibleLabel = !attribute ? node.parentElement : attribute === 'placeholder' ? node : null;
    if (visibleLabel && /\p{Script=Han}/u.test(value)) {
      localize(visibleLabel, chineseFontMarker, '');
      const select = visibleLabel.matches('option') ? visibleLabel.closest('select') : null;
      if (select) localize(select, chineseFontMarker, '');
    }
    const before = read(node, attribute);
    if (before === value) return;
    const changes = original.get(node) ?? new Map();
    const prior = changes.get(attribute);
    changes.set(attribute, { before: prior?.after === before ? prior.before : before, after: value });
    original.set(node, changes);
    write(node, attribute, value);
  }

  function translate(root, inHeader = false, inFilters = false) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!node.data.trim() || parent.closest(skipText)) continue;
      // 无显式 value 的选项以原文本作为提交值，区域和赛事选项也保留原文。
      const option = parent.closest('option');
      if (option && (!option.hasAttribute('value') || !option.closest('#player_view, #players-role, #players-role-familiarity, dialog'))) continue;
      const value = translatedText(node.data, inHeader, inFilters);
      if (value === undefined) continue;
      const leading = node.data.match(/^\s*/)[0];
      const trailing = node.data.match(/\s*$/)[0];
      const key = termKey(node.data);
      if (roleName(key) || lookup(traitTerms, key)) {
        const labelled = parent.closest('[data-profile-role], #player-role-filter-dialog label, #compare-roles tbody th, .player-preferred-move-label, #player-preferred-moves-guide li strong');
        if (labelled && (!labelled.hasAttribute('title') || original.get(labelled)?.has('title'))) {
          localize(labelled, 'title', node.data.trim());
        }
      }
      localize(node, '', `${leading}${value}${trailing}`);
    }

    const attributeSelector = '[title], [placeholder], [aria-label], [data-site-tooltip]';
    const elements = [...root.querySelectorAll(attributeSelector)];
    if (root.matches(attributeSelector)) elements.unshift(root);
    for (const element of elements) {
      if (element.closest(skipText) || element.matches('img, option, [position], [data-profile-position]')) continue;
      for (const attribute of ['title', 'placeholder', 'aria-label', 'data-site-tooltip']) {
        // 职责和球员习惯的英文悬停提示用于对照。
        if (attribute === 'title' && original.get(element)?.get('title')?.before === null) continue;
        const value = element.getAttribute(attribute);
        if (value) localize(element, attribute, translatedText(value, inHeader, inFilters));
      }
    }
  }

  function positionHint(code) {
    const label = lookup(positions, code.toLowerCase());
    return label ? `${code.toUpperCase()} · ${label}` : undefined;
  }

  function addPositionListHint(element) {
    const hints = element.textContent.trim().split(/\s*\/\s*/).map(positionHint).filter(Boolean);
    if (hints.length) localize(element, 'title', hints.join('；'));
  }

  function addPositionHint(element) {
    const code = element.getAttribute('position') ?? element.getAttribute('data-profile-position');
    const hint = positionHint(code);
    if (!hint) return;
    const attribute = element.hasAttribute('data-site-tooltip') ? 'data-site-tooltip' : 'title';
    const current = read(element, attribute);
    const existing = current?.replace(new RegExp(`^${code}(?:\\s*:\\s*|$)`, 'i'), '');
    const familiarity = existing ? lookup(positionLevels, termKey(existing)) ?? existing : '';
    const tip = current?.startsWith(hint) ? current : `${hint}${familiarity ? ` · ${familiarity}` : ''}`;
    localize(element, attribute, tip);
    if (element.hasAttribute('aria-label')) localize(element, 'aria-label', tip);
  }

  const commonRoots = '.breadcrumbs > a[href="/"], .breadcrumbs > a[href="/players"]';
  const profileRoots = [
    commonRoots, '.player-hero dt', '.player-hero dd', '.player-hero .player-hero-ratings',
    '.player-hero button', '.player-hero summary', '.player-hero figcaption', '.player-mobile-tabs', '#player_stats',
    '#player-mobile-info h2', '#player-mobile-info .key', '.player-hidden-attributes',
    '#player-career h2', '#player-career caption', '#player-career thead', '#player-career tfoot',
    '#player-career [data-player-career-toggle]', '#player-career .player-career-label',
    'a[href*="/player-similar.php"]', '.player-section-title', '.similar_players .header', '.similar_players .players .value',
  ].join(', ');
  const searchRoots = [
    commonRoots, '#sidebar', '#content > p', '#content .player-list-view',
    '#content .player-selection-actions', '#content .filters', '#content .database-table-head',
    '#player-role-filter-dialog', '#player-attribute-filter-dialog',
  ].join(', ');
  const compareRoots = [
    commonRoots, '.breadcrumbs > a[href="/players/compare"]', '.player-compare-page h1',
    '.player-compare-page-nav', '.player-compare-page header', '.player-compare-page summary',
    '.player-compare-page canvas[data-player-compare-radar]',
    '.player-compare-radar-card table caption', '.player-compare-radar-card thead',
    '.player-compare-page-section thead th:first-child', '.player-compare-page [data-player-compare-remove]',
    '#compare-overview tbody th', '#compare-attributes tbody th', '#compare-roles tbody th',
    '#compare-attributes .player-stat-help-popup',
  ].join(', ');

  function translateCompareRadarData(root) {
    // 网站把雷达轴标题和球员数值放在同一份 JSON 中，画布绘制前只替换轴标题。
    const config = root.querySelector('script[type="application/json"][data-player-compare-radar-data]')?.firstChild;
    if (!config?.data) return;
    let radar;
    try {
      radar = JSON.parse(config.data);
    } catch {
      return; // 页面仍在解析时，观察器会在配置文本补全后再次处理。
    }
    if (!Array.isArray(radar?.labels) || !radar.labels.every(label => typeof label === 'string')) return;
    const labels = radar.labels.map(label => translatedText(label) ?? label);
    if (labels.some((label, index) => label !== radar.labels[index])) {
      config.data = JSON.stringify({ ...radar, labels });
    }
  }

  function translateCompare() {
    translateCompareRadarData(main);
    for (const position of main.querySelectorAll('.player-compare-column-player small + small')) addPositionListHint(position);
    const translatedValueRows = new Set(['潜力（PA）', '年龄', '身价', '工资', '惯用脚', '合同到期']);
    for (const row of main.querySelectorAll('#compare-overview tbody tr')) {
      const label = row.firstElementChild?.firstChild?.data?.trim();
      if (label === '位置') {
        for (const cell of row.querySelectorAll('td')) addPositionListHint(cell);
      } else if (translatedValueRows.has(label)) {
        for (const cell of row.querySelectorAll('td')) translate(cell);
      }
    }
  }

  function translateRadar(chart) {
    for (const label of chart.querySelectorAll('text:not(.profile-radar-number)')) {
      const text = label.firstChild;
      if (text?.nodeType === Node.TEXT_NODE) localize(text, '', translatedText(text.data));
    }
    const name = chart.getAttribute('aria-label');
    if (name) localize(chart, 'aria-label', translatedText(name));
  }

  function translateStatHelp() {
    for (const trigger of main.querySelectorAll('[data-player-stat-name][data-player-stat-description]')) {
      const name = termKey(trigger.getAttribute('data-player-stat-name'));
      localize(trigger, 'data-player-stat-description', lookup(statDescriptions, name));
    }

    // 页面更新时，已经打开的弹层可能还显示上一次读取的说明。
    for (const popup of main.querySelectorAll('[data-player-stat-help-popup]:not([hidden])')) {
      const title = popup.querySelector('[data-player-stat-help-title]')?.textContent.trim();
      const copy = popup.querySelector('[data-player-stat-help-copy]')?.firstChild;
      if (!title || copy?.nodeType !== Node.TEXT_NODE || !copy.data.trim()) continue;
      const description = lookup(statDescriptions, termKey(title)) ?? statDescriptionsByTitle.get(title);
      localize(copy, '', description);
    }
  }

  function translatePage() {
    const active = comparePage || profilePage || main.querySelector(databaseSelector)?.value === '9';
    for (const [node, changes] of original) {
      if (!node.isConnected) original.delete(node);
      else if (!active) {
        for (const [attribute, change] of changes) {
          if (read(node, attribute) === change.after) write(node, attribute, change.before);
        }
        original.delete(node);
      }
    }
    if (!active) return;

    const roots = comparePage ? compareRoots : profilePage ? profileRoots : searchRoots;
    for (const root of main.querySelectorAll(roots)) {
      translate(root, root.matches('.database-table-head, .similar_players .header'), root.matches('.filters, #sidebar'));
    }
    if (profilePage || comparePage) translateStatHelp();
    if (comparePage) {
      translateCompare();
      return;
    }
    if (profilePage) {
      for (const chart of main.querySelectorAll('#player_stats .profile-radar-chart')) translateRadar(chart);
      for (const label of main.querySelectorAll('#player_stats [data-profile-position-label]')) {
        const text = label.firstChild;
        const position = text?.data?.trim().match(/^([A-Z]+\s*·\s*)([A-Z]+)$/i);
        const familiarity = position && lookup(positionLevels, termKey(position[2]));
        if (familiarity) localize(text, '', `${position[1]}${familiarity}`);
      }
      for (const key of main.querySelectorAll('#player-mobile-info .key')) {
        if (key.textContent.trim() === '惯用脚：' && key.nextElementSibling?.matches('.value')) translate(key.nextElementSibling);
      }
      for (const badge of main.querySelectorAll('.player-hero-eyebrow > span:not([aria-hidden])')) addPositionListHint(badge);
    }
    const pitchScope = profilePage ? '#player_info, .similar_players' : '#sidebar, #player_table, #player-role-filter-dialog';
    for (const scope of main.querySelectorAll(pitchScope)) {
      for (const marker of scope.querySelectorAll('[position], [data-profile-position]')) addPositionHint(marker);
    }
  }

  let scheduled = false;
  function scheduleTranslation() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(update);
  }

  const observer = new MutationObserver(scheduleTranslation);

  function update() {
    scheduled = false;
    observer.disconnect();
    translatePage();
    observer.observe(main, {
      subtree: true, childList: true, characterData: true, attributes: true,
      attributeFilter: [
        'aria-label', 'data-site-tooltip', 'placeholder', 'selected', 'title', 'hidden',
        'data-player-stat-name', 'data-player-stat-description',
      ],
    });
  }

  function installStyles() {
    const style = document.createElement('style');
    style.textContent = `
      @font-face {
        font-family: "FMInside Noto Sans SC";
        src: local("Noto Sans SC"), local("NotoSansSC-Thin");
        font-weight: 100 900;
        unicode-range: U+2E80-2FFF, U+3000-303F, U+31C0-31EF, U+3400-4DBF,
          U+4E00-9FFF, U+F900-FAFF, U+FE10-FE1F, U+FE30-FE4F, U+FF01-FF60,
          U+FFE0-FFE6, U+20000-2FA1F;
      }
      #main_body [${chineseFontMarker}] {
        font-family: Inter, "FMInside Noto Sans SC", sans-serif;
      }
      #main_body [${chineseFontMarker}][data-player-stat-help-copy] {
        line-height: 1.6;
      }
    `;
    if (profilePage) {
      style.textContent += `
        #player_stats :is(.profile-stat-group, .profile-set-pieces, .profile-importance-key) {
          --profile-key-bg: #fff1f2;
          --profile-key-fg: #a61b35;
          --profile-preferred-bg: #f5f6f8;
          --profile-preferred-fg: #596273;
        }
        html[data-theme="dark"] #player_stats :is(.profile-stat-group, .profile-set-pieces, .profile-importance-key) {
          --profile-key-bg: #40252d;
          --profile-key-fg: #ff9aa8;
          --profile-preferred-bg: #262a31;
          --profile-preferred-fg: #a7b0bf;
        }
        #player_stats tr[data-importance="key"] > .profile-stat-name {
          box-shadow: inset 2px 0 var(--profile-key-fg);
          font-weight: 700;
        }
        #player_stats tr:is([data-importance="key"], [data-importance="preferred"]) .profile-importance-label {
          position: static;
          display: inline-block;
          width: auto;
          height: auto;
          margin-inline-start: 0.4em;
          overflow: visible;
          clip-path: none;
          white-space: nowrap;
          font-size: 11px;
        }
        #player_stats tr[data-importance="key"] .profile-importance-label {
          color: var(--profile-key-fg);
        }
        #player_stats tr[data-importance="preferred"] .profile-importance-label {
          color: var(--profile-preferred-fg);
        }
      `;
    }
    document.head.append(style);
  }

  function start() {
    main = document.querySelector('#main_body');
    if (!main) return;
    if (comparePage && !main.querySelector('.player-compare-page')) return;
    if (!comparePage && !profilePage) {
      if (!main.querySelector(databaseSelector)) return;
      main.addEventListener('change', event => {
        if (event.target.matches(databaseSelector)) scheduleTranslation();
      });
    }
    installStyles();
    update();
  }

  if (document.readyState === 'loading') {
    if (comparePage) {
      const radarObserver = new MutationObserver(() => translateCompareRadarData(document));
      radarObserver.observe(document, { subtree: true, childList: true, characterData: true });
      document.addEventListener('DOMContentLoaded', () => radarObserver.disconnect(), { once: true });
    }
    document.addEventListener('DOMContentLoaded', () => requestAnimationFrame(start), { once: true });
  } else {
    start();
  }
})();
