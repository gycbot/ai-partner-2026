/* 2026 你的 AI 搭子人格 · 题目与人格数据
 * 计分：每题选项向 1–2 个人格加分；总分最高者为结果；同分按 PERSONA_ORDER 优先。
 * 改题：改 QUESTIONS；改人格：改 PERSONAS（保持 id 与选项 scores 一致）。
 */
window.AI_PARTNER = {
  version: "ai-partner-2026.v1",
  title: "2026 你的 AI 搭子人格",
  PERSONA_ORDER: ["midnight", "cocreate", "pipeline", "qa", "confidant", "oneliner"],
  PERSONAS: {
    midnight: {
      id: "midnight",
      name: "午夜联调员",
      tagline: "三点半还在改第三稿",
      tags: ["深夜高频", "多轮追问", "边改边聊"],
      blurb: "你把 AI 当成随时在线的联调搭档。灵感来了不等人，深夜对话往往最长，也最认真。",
      yearNote: "2026 年，你最好的想法，多半是在夜深时聊出来的。",
      accent: "#1a5c4a"
    },
    oneliner: {
      id: "oneliner",
      name: "一句话导演",
      tagline: "三个词丢出去，等成片",
      tags: ["极简指令", "结果导向", "少说多看"],
      blurb: "你不爱写长提示。一句意图丢过去，满意就收；不行就换角度，从不陪聊。",
      yearNote: "2026 年，你的效率来自敢删，而不是敢堆。",
      accent: "#1a5c4a"
    },
    cocreate: {
      id: "cocreate",
      name: "共创主编",
      tagline: "把 AI 当搭档，不是工具",
      tags: ["长上下文", "来回打磨", "共同署名感"],
      blurb: "你习惯把背景、约束、样例一次说清，再和模型一起改到能交差。像带一个懂你的副手。",
      yearNote: "2026 年，你的署名里，会悄悄多一个看不见的搭档。",
      accent: "#1a5c4a"
    },
    qa: {
      id: "qa",
      name: "冷静质检官",
      tagline: "先挑错，再留用",
      tags: ["高怀疑", "逐句核验", "只取精华"],
      blurb: "AI 给你草稿，你负责过关。事实、语气、格式，不过线就不放过。信它，但更信自己的眼睛。",
      yearNote: "2026 年，你的优势不是生成速度，是敢说「这一版不行」。",
      accent: "#1a5c4a"
    },
    confidant: {
      id: "confidant",
      name: "年度树洞",
      tagline: "工作之外，也跟它聊人生",
      tags: ["情绪倾诉", "决策参谋", "长期陪伴"],
      blurb: "你不只拿它写材料。卡壳、纠结、年底复盘，也会打开对话框。它听得住，你也说得开。",
      yearNote: "2026 年，你会更清楚：哪些话适合说给人，哪些话先说给它。",
      accent: "#1a5c4a"
    },
    pipeline: {
      id: "pipeline",
      name: "编排操盘手",
      tagline: "搭流水线，让模型跑起来",
      tags: ["工具链", "批量自动化", "Agent 思维"],
      blurb: "你关心的不是单次回答，而是整条链路：输入、调用、校验、输出。AI 是节点，你是调度。",
      yearNote: "2026 年，你会少聊闲天，多把流程焊死。",
      accent: "#1a5c4a"
    }
  },
  QUESTIONS: [
    {
      id: "q1",
      tip: "时间",
      q: "你最常在什么时候打开 AI？",
      options: [
        { t: "深夜灵感来了，一聊就是一小时", s: { midnight: 2, confidant: 1 } },
        { t: "上班卡点，三分钟要一个能交差的稿", s: { oneliner: 2, qa: 1 } },
        { t: "开工前先把任务拆好，再开长对话", s: { cocreate: 2, pipeline: 1 } },
        { t: "批量任务排队跑，人只盯异常", s: { pipeline: 2, qa: 1 } }
      ]
    },
    {
      id: "q2",
      tip: "开场",
      q: "第一句，你通常怎么写？",
      options: [
        { t: "三个关键词，直接开干", s: { oneliner: 2 } },
        { t: "角色、约束、样例，先铺好再提要求", s: { cocreate: 2, pipeline: 1 } },
        { t: "先倒一肚子背景，想到哪写到哪", s: { midnight: 1, confidant: 2 } },
        { t: "先要一版，再逐条标「这里不对」", s: { qa: 2, cocreate: 1 } }
      ]
    },
    {
      id: "q3",
      tip: "用途",
      q: "回看这一年，你最常让它干什么？",
      options: [
        { t: "写稿、改稿、润色到能发出去", s: { cocreate: 2, qa: 1 } },
        { t: "写代码、查报错、对接口", s: { midnight: 2, pipeline: 1 } },
        { t: "帮我理清纠结，做决定前的参谋", s: { confidant: 2 } },
        { t: "串工具、跑批、自动生成一堆变体", s: { pipeline: 2, oneliner: 1 } }
      ]
    },
    {
      id: "q4",
      tip: "翻车",
      q: "它一本正经说错时，你的第一反应？",
      options: [
        { t: "当场拆穿，要求给出处", s: { qa: 2 } },
        { t: "换个问法，再试两轮", s: { midnight: 1, cocreate: 2 } },
        { t: "算了，自己改，不跟它纠缠", s: { oneliner: 2, qa: 1 } },
        { t: "记下这个坑，下次写进流程校验", s: { pipeline: 2, qa: 1 } }
      ]
    },
    {
      id: "q5",
      tip: "节奏",
      q: "一次像样的对话，你更像哪种？",
      options: [
        { t: "来回十几轮，越聊越细", s: { midnight: 2, cocreate: 1 } },
        { t: "两三轮就停，够用就走", s: { oneliner: 2 } },
        { t: "一轮出大纲，后面全是批注修改", s: { qa: 2, cocreate: 1 } },
        { t: "人几乎不聊，脚本和 Agent 在跑", s: { pipeline: 2 } }
      ]
    },
    {
      id: "q6",
      tip: "边界",
      q: "你会把和 AI 的对话给别人看吗？",
      options: [
        { t: "会，当共创记录分享", s: { cocreate: 2 } },
        { t: "只截有用的段落，隐去过程", s: { qa: 1, oneliner: 1 } },
        { t: "几乎不，有些话只说给它听", s: { confidant: 2, midnight: 1 } },
        { t: "对话本身不重要，交付物才给人看", s: { pipeline: 2, oneliner: 1 } }
      ]
    },
    {
      id: "q7",
      tip: "年终",
      q: "如果用一句话形容你和 AI 这一年？",
      options: [
        { t: "它成了我夜班的固定工位", s: { midnight: 2 } },
        { t: "它让我更快，也逼我更挑剔", s: { qa: 2, oneliner: 1 } },
        { t: "它像一个不会累的合作者", s: { cocreate: 2, confidant: 1 } },
        { t: "它是我系统里的一枚零件", s: { pipeline: 2 } }
      ]
    },
    {
      id: "q8",
      tip: "2026",
      q: "明年，你最想要的 AI 搭子是？",
      options: [
        { t: "懂我上下文、能接着昨夜聊下去的", s: { midnight: 1, confidant: 2 } },
        { t: "听一句就能出像样成品的", s: { oneliner: 2 } },
        { t: "能一起改到满意、像真人搭档的", s: { cocreate: 2 } },
        { t: "能嵌进工作流、自动盯异常的", s: { pipeline: 2, qa: 1 } }
      ]
    }
  ]
};
