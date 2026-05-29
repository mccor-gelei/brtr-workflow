// 初始预置数据
const SEED = {
  accounts: [
    { id: 'bncl', name: '百年翠丽', slug: 'bainian-cuili', color: '#1A1A1A', brand: 'bainian' },
    { id: 'hsgy', name: '汉斯格雅-杭州', slug: 'hansgrohe-hz', color: '#2B5F8A', brand: 'bainian' },
    { id: 'whm', name: '沃赫曼', slug: 'woheman', color: '#8B4513', brand: 'woheman' },
  ],

  directions: [
    // 百年品牌 - 5个选题方向
    { id: 'bn-d1', name: '产品测评', brand: 'bainian', description: '单款产品的深度体验与横向对比' },
    { id: 'bn-d2', name: '设计案例', brand: 'bainian', description: '真实客户案例的空间设计与落地' },
    { id: 'bn-d3', name: '安装实景', brand: 'bainian', description: '施工现场还原，展示工艺细节' },
    { id: 'bn-d4', name: '品牌故事', brand: 'bainian', description: '品牌历史、理念与人物故事' },
    { id: 'bn-d5', name: '行业科普', brand: 'bainian', description: '厨卫建材选购/养护知识分享' },
    // 沃赫曼品牌 - 3个选题方向
    { id: 'whm-d1', name: '产品展示', brand: 'woheman', description: '新品发布与核心产品视觉呈现' },
    { id: 'whm-d2', name: '使用场景', brand: 'woheman', description: '不同空间下的产品搭配与使用' },
    { id: 'whm-d3', name: '技术解析', brand: 'woheman', description: '产品技术原理与工艺优势拆解' },
  ],

  templates: [
    // 百年 - 5个模板
    { id: 'tpl-bn-1', directionId: 'bn-d1', name: '产品测评模板', structure: getDefaultStructure('产品测评') },
    { id: 'tpl-bn-2', directionId: 'bn-d2', name: '设计案例模板', structure: getDefaultStructure('设计案例') },
    { id: 'tpl-bn-3', directionId: 'bn-d3', name: '安装实景模板', structure: getDefaultStructure('安装实景') },
    { id: 'tpl-bn-4', directionId: 'bn-d4', name: '品牌故事模板', structure: getDefaultStructure('品牌故事') },
    { id: 'tpl-bn-5', directionId: 'bn-d5', name: '行业科普模板', structure: getDefaultStructure('行业科普') },
    // 沃赫曼 - 3个模板
    { id: 'tpl-whm-1', directionId: 'whm-d1', name: '产品展示模板', structure: getDefaultStructure('产品展示') },
    { id: 'tpl-whm-2', directionId: 'whm-d2', name: '使用场景模板', structure: getDefaultStructure('使用场景') },
    { id: 'tpl-whm-3', directionId: 'whm-d3', name: '技术解析模板', structure: getDefaultStructure('技术解析') },
  ],

  contentItems: [],
};

function getDefaultStructure(directionName) {
  return {
    sections: [
      { type: 'hook', label: '开头hook（0-5秒）', placeholder: '一句话抓住注意力：痛点/反常识/视觉冲击' },
      { type: 'intro', label: '引入（5-15秒）', placeholder: '点明主题，建立期待' },
      { type: 'body', label: '核心内容（15-45秒）', placeholder: `${directionName}的核心信息点，分2-3个层次展开` },
      { type: 'climax', label: '亮点/高潮（45-55秒）', placeholder: '最打动人的画面或观点' },
      { type: 'cta', label: '结尾引导（55-60秒）', placeholder: '关注/点赞/评论引导，或品牌slogan收尾' },
    ],
    notes: {
      voiceover: '',   // 口播要点
      broll: '',       // B-roll 建议
      props: '',       // 道具/场景准备
    },
    // 审核 Checklist 为固定组成部分
    reviewChecklist: [
      { key: 'audience', label: '给谁看', question: '目标受众画像是否清晰？面向哪类人群？', passed: false },
      { key: 'angle', label: '从什么角度切入', question: '切入视角是否独特、有记忆点？与竞品内容差异化在哪里？', passed: false },
      { key: 'gain', label: '用户看完获得什么', question: '是否提供实用知识/情感共鸣/审美启发？用户是否有收获感？', passed: false },
      { key: 'asset', label: '最终我们沉淀了什么', question: '内容是否强化了品牌资产？信任感/专业认知/品牌调性是否有沉淀？', passed: false },
    ],
  };
}
