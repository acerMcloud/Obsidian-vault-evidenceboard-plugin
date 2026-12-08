"use strict";

const {
  Component, EditableFileView, FuzzySuggestModal, ItemView, MarkdownRenderer, MarkdownView, Menu, Modal,
  Notice, Plugin, PluginSettingTab, Setting, TFile, TFolder, getFrontMatterInfo,
  setIcon, setTooltip,
} = require("obsidian");

const VIEW_TYPE = "evidence-board-view";
const GRAPH_VIEW = "evidence-board-graph";
const EXTENSION = "evidenceboard";
const EXAMPLE_ROOT = "证据板示例";
const EXAMPLE_FOLDER = `${EXAMPLE_ROOT}/阅读后的自检`;
const EXAMPLE_NAME = "阅读后的自检";
const EXAMPLE_PATH = `${EXAMPLE_FOLDER}/${EXAMPLE_NAME}.${EXTENSION}`;
// The reading exercise chart is shipped in the main bundle for offline installation.
const READING_FIGURE = [
  "iVBORw0KGgoAAAANSUhEUgAAAsAAAAC2CAMAAADgFcsoAAAAYFBMVEX9/Pb8+vP7+fL6+fP6+fL6+fH69+749+749On29Oz29Ov2",
  "9Orz9Ov18+r38OHq8OXj7uPj7ePj7eLj7eHi7eL16tb159P059P059L059Hi6+Dm5dXe5Na/xrh0g28nOzD6SpolAAAUzElEQVR4",
  "2u2dDXuiPNOGQxVSfMGwVtsSkvj//+UzM0kAW+27u0e7t+B17dYPFNvIyTCZTCZqB0ELlsJXAAFgCALAEASAIQAMQQAYggAwBAFg",
  "CABDEACGIAAMQQAYAsAQBIAhCABDABiCADAE3RvAdV1fefiV2t3vfdzFPu2n97TXXq4vd7omHE4APCFCKLUmgaHb3W9A0rZV3WYO",
  "K/2R3934eXPmWl3qD2C3Vf41da2LKu8+e1ddXJXG8QTAGaLCn89nr1i6CudzMPK4+org4qVlgtvShRB8cWFIn+gzzoP6oJJ28MHU",
  "6Xc6+Z07W0Yj3Bb0MQl6/hPkgWl3deuuytQ4oAA42d8dA+dFhrlKj91tK1cT814xwIrhD2oGMDE9fcZMbjswmUU7ARxob/9UzT6H",
  "NYynkyrSh32Wr+BFAOC0Pcy4mD8ubjHS6pBer9vw8Z1kS68jp6y8V4lxjRZYqDU1PY+faAKLN0b5UgNg6EuA6zm/5/njLwCOjFod",
  "OTyTd5CVHJKrAGuh3amnoiiVAHxI+GeD7D7tUwNg6EuABaqzI+qCd2IR2QrTY2duf1REMRS76oO1DW1l0u6X8n7Q0R8INm4Q4+sC",
  "vdckkz5cAbg1n3wRuUo4AAyAJQogTBklPSdVe37MVFlVfdFNSmbWF/ajZdwJiuGzB1zUslvw+pOH4cvYjbSOenlzDyK4oq2rQtNf",
  "5NVT9VSyihIAA+AJRbZ6yfMMo+ihr7+Ko8VIQ/js7u6uO8Cp89YWqlSfAS7EahPZ4UWpkDtzErngiJ34waHWORoHgAHw5AKT+3mV",
  "uaC/BJi9geAu4w3nSOEtgGutNeH4GXqvwtijiy+K9dUm/gUxQkGXhrKNUeIIMA4oAP4qahB0e0smxr18K+CFVllrtVIxmuylJxim",
  "IYdS4mKhqHzykltDcvF38EMzRRrC1SBI9JDP7FBMAGMkAwBnPty8d5QfEMBa3RITXNXRMvpIrmbKyHX2wYWPTvAlwGSIU+jDK1ew",
  "WR7N9o0oXvpNZyE4Ru4sAAbAoxucNbqfAnDlwg15vpjXhfJx2M5PGNPQ2nDVi5gBTG5EApIMLmOan57DxsVzKEfXpj8xEfxEHrEA",
  "bAAwAM7urB/7buexQ0cA3wroyshbq4fg1I6iCkrIdEIzAaardh5HYNxTyM1Fyz4DNltVbX0k96mK51D8xGrKeEgjdcNTVbQAGABf",
  "qLrhA38NsDi7TnH6j7BHUTdjYnpZkP7dqCG6EIS2ilkOcdQi/1iKJ2hl5D2F3LlI8zDLeIi/r1UcOJYTogXAADjr7wAOKThW1yFu",
  "oijDFCW4EoVojYouh/Drp6Fk6i7G2K5y7tMvGnMqqdfoom8BgAHw7sOoGlm9hIeLg2je8YX9lqomJtnQ9T8OhXBYIOdF3gJ4J9CH",
  "NAYSx46js1LHITpyZfynkTiBd1ep0uceHgAGwBcAm5z9VYsDWqREMAoO3ApCFO2UhdamgYkpI61NLsDFULLlgTgBOAZ10/5GCN7V",
  "mXl34YxL5k9NI3DazwJs8ukt0ikB8Gww+ZrNHKqbkeBWm5xZNu5OHbgUV75mgv1ogYXcnL0TB9mq0fC6DXUL3TZGIRwHnIudnQfX",
  "gm/bMwAGwB/TGq5ouD1aG3cKnAe5zW5pSACrqyN7o7EOxGywOjoNimNwNMSWTwLyh0M2z15ibPUlvaaoqlbOAAAMgDOL41V7DKPF",
  "8IC+PZZchVkwgrjzyWGlKO14PkyDI4weDf3GTtyudBS8SBaYQhLelkw2x9tcO4spx8GUp9kfRn4OOcQ1AAbAc9XGDS8mjDbQvrzY",
  "JsTowK2PEr/57Ogz02Bcmz2KOIrh09hvm/gly9nGvCF+V1GS55F8YCKYIm/ENE1jGnywgnjEWNyIfH0g48uuN6k2ABgAXzjBqnQj",
  "dpRUbq1kKoS2vpnQHk3kLo2uUYQhesK+KCv+KDKVcz/C18JedhSCpaQ0Ncj76AGlS7TGusQ8vz32C2VEOjrbwb9oSoenv5TlATAA",
  "ns/IMNlMxnjapxjslVl0JmUyROiI9JwxRobU+YLGG2auK+VFuIGYNfMtn1PUp9+rIsBWxkdohO+FzgvxHcbMCnIucDwBsLCYr/Jh",
  "kJhWGNN1c1Th2pQ4IdemhAYrszLTeJ7j1KDwqRvHHq5ED672GO38/S455EMRvWAK77Xtx7Q5X+B4AmChYpPNb9nOAY4JO7cIrshq",
  "h2R0hV86E2K/zpTzXtfcEEvWr1c+XIlQxD6cmGKv8kZyS2g4ZTcWqJilUKRfCgHgmNwVbFHH2Wxnuvy7YbBt+WVdE0peMDEdok0o",
  "0Uiy56G5lNxL8BpN/m2bGQ7qyXE3r2w/GWhfGmtazSMolMSeziBHPT1TFBfxkjHa5krwC4CnMNpLoaV7zwG0Ykfzzqqq/poQCjeI",
  "48tTjWf5NhQso1uypbuiLHn6BRXjoU8jiCkoR0PTWsrzkIyNonR2yg/+P11RyZ5UGOhJwnqWEb2cFEJ/oA+xYAWmYwDgGcEqV4mK",
  "ueq/X3usVZcleQp+yiGGanbhZ4ppE/W6dDFu4elFlNde5yJqU+av7K/U1RBeHQeyqx3sLwC+VnLvj6vmfXh76mx9+pR8SrQfS/bd",
  "+ND/5yXgC4AhCABDEACGIAAMAWAIAsAQBIAhCABDABiCADAEAWAIAsAQAIaguwW4haA70F8DXGkI+u/1lwDrGyu6QtA/ldX1XwCs",
  "d87VDQT916obmkpZ//Fq9cY1BQTdgbaFsc0fAkzugy7KLQTdgUr1cmsJtVsA104r8Avdi5S5UfXjVoFr14Bf6J5ssH25Oin9Rm20",
  "1uE7g+4KYGPr36/MU1EHDl8adF8m+Ooqar8JcKmvORSF4ncV8a0Fv4tF7+Q6O/LK9IZi/MBifBgfKJwr0A8DXPIi8RPMOj3STUO8",
  "8o3ecsgiL/dS5gf0hu1209T0mq7Tvlr2Es751XwLQT8GcFlQsfTNJ5gLWj2eq1bLSrQ+HFQaONFFXItLVuQstKKiZlsqtuaKuizk",
  "nbL8kSo1FV3T9DTUOD7QDwKsuWh1UOIV0AdRrV8muGT0pPgp39b+7DepTOSvWC9diqPSivWaCSfYab0AqpstXDPe9JRfsPxUaRwh",
  "6IcALnn9bqFMBjY0LyGkyAVQcfm2tACMoSqWLtldXmWIFoQz0ZOIO8ubfePyYrKydixtOQRZyhAxO+iHAKZ+GBPW8A/7DnLNFzIb",
  "MqTyn18iyv02LowoADvqmmkeyGbegyy4GXixmBAarqBKH2fTcuJ+Y9nTwCGCfgTgUgwlr7cinJYCMHu6Rvlp7XllHQ19SAnUCHCY",
  "1tWihS3ERiuGN4RfvPMvdp+dWN9oxjFuAv0EwETVuFwcV5hWEeC4OkDt2TOgJQO8SysFTC7EyLbz50YJ4wzwtE4RAZx8aL5x4Bf6",
  "EQtMIyDOxIWAnHXZhZCnMwscSuLU55U0oguRFWF2njHWLqTFiGiL2GVLdrgx1KMDwNCPuBB6xilTFn1gCoeV+QWGuVG81gU9Zgeh",
  "ZoBH5yL7wPxymWJubI3FB+ZFkAluMseIQ0A/BfDoD+giA0xrWhTGpZgY/2gOo0lcmCO8YVxhnpctchyhkP+Fm/wRyzsr3kz3DVI3",
  "oZ+zwC5SGbYFLWEhANfxftaL8xJpICeD/IFGaFVxkIMAbvhONs1dCH6bcrEfBwMM/TTANBSxzYHdGEbjaIIMq7m41FtII3OevFs7",
  "A9jQrmXtVAQ4uxBObfmJaw4eIxnQv/GB7czoRqzTqvZiga2MdniOnHHcOO0TPZDGFMkCT7trMdTRgtfwIaAf94Hn/AmButRxoI3G",
  "5byWNQ7JEFOnzOvz5APzXU0/cSHlafcyDdABYOhnLbCNroPfljJL1Bi5i1f96BE80bDxtmiif/tU0CxSydihABzt3hS0KwffjGxI",
  "H/YyJq2xcISgn8qF4OE1Tn9kyi7mim7HBElJAeZh5whjSePItFOpJdom6ZU0hEeJv5yNRpvpvzDLD5JwhKCfykbTdby6M2XlTFd+",
  "S4aRiK51Sh3m3SOgtHXMJdYaLgP072ZkfMdfAGKhJQMMQQAYAsAAGALAEASAIQgAQwAYAEMAGIIAMAQBYAgAfwB4RTA/Pa2vUVOb",
  "NtvVjNdvNt8HMNXoO3br0LEpU8M2pTmurU3bat+/rUTP5ab8JoCLxh4Pa5H9pYu1NSq3Se37/r1/X4f60/aC4L8HmA71YUWyHR/t",
  "dTUqtmlD5vd9NXrrT+XmewA2qwL4YLlpRWdX16bNqX9/XxPBz98C8MoMMOmon9Z2UnKb1mWABeESAF81VysE2ALgPwL4F31l1q4C",
  "YBsb0tH/rOUD3IszQU+nXj1v5Rf6Pjsa/fvb24MBPDu6nREd7MIBlnZQo44ZYHrULRrg19P7KepVnr7KD4Un+hO9lrYTuq+nt/6R",
  "LPCRLBUV3enornNSITjWh7ILBtg2XkodU/3N4GaVso7dYgHuTz70fare9dpPbepPp4EqGwyk/v3UB09E09a+fxCAj51uuJR6t6G6",
  "EFN9E++OSwbYxOLHXLzCzYq2dMsG2OeyoW9zgPvxDPWnvbyJXj0933Ho4jsBFqs71tSxsaaqI5K9WS7Alv9+LxW66ZartZRc89Xb",
  "w3G5LoSY4IFo9cXznhAtqhAqKk73GteC4B+ywIHpjYWe75fgbwXYcFGoc6wW5ZrZ4gLL8yEmgBup4yZViqkhXSeNdI3pDksGeLK1",
  "fmaBT97vYxmwExvgMIzmuH8MH9h2hle4sHR4yRz7JNcttxN37CyVawshAcy+cFr+wy3WhSB8w7jyyAXAfVrfTDZ7afPbY/nAblzP",
  "4pfJJfrOYcEA2+TL+/Qv1t2OiyTYpQL8ynBmbpnm6jm6EOxUkA0eIrz8/LViH3j/GD4wHW2fjy+tCUd9ni5GIxYM8KHLkQcBOPXc",
  "5c4clxtG20f/ltty6pPXSz/71Lnjmz6184F8YNJkgRnmscO+6DgwF+NmP5gB5lXteBk7ul+kXz/6wAyw35/o/jTMfeB5SG1yM8Kj",
  "AGyouqThJbS2mi1wNlhLBpgvIVyh2LLzS5eUruEndoljjDOA5y4EHSeO9jLMHPvlF9iV6Pfi/T5UHPhwcYWdzualA8xRwYYLc7uu",
  "kwYelziSPAP4lA+Sl7CDz25En9bjOTHVBDAPyrEtfpCRuO44rlDITnBc4NsvuxNHrbLsERnxjjpa/paa5peZZzkbyBj8DOEwnFLA",
  "9+TjclI00OwpVuyZEO/7t4exwGPkjGNntGwh1/xtFh1GY4Kp2jw97MjtPbxInMV2C89G60/7dz/FeCksMVDYzHN4+NRTEOKV7l/7",
  "/V76e/vXx8mFMDMdjKzYba0xC89GSw5vvJWmHZaeTtn3b6c+6u39RJvIV6AuXc//96f3nJU2Ja09CMB2poMdj/+a8oHtolNEp3RK",
  "MrsxHU1YjSmUnI323vc98oEPSGhHQjsABsAA+J+7EAfOXh+dh9mF99LDWBLAyRtafqMufOCs6OP2/eXGBwWY+muUzkMddhOPedPl",
  "g2wEBpMX3WrskvKBjfz5Jjaqa7J3b+NgnNkspVEzgLnPJpJ+Gz8navdZS5q5/M3plJQ46TuKpnVyzCmAJl12GlbmjMopx/3+8ytn",
  "+cDeN9SuA7eNJhbFu5hnSdHhQ+cX06gJ4FfvY8SThis40YFCZ/v9lMw+LIjgb7XAkrtOq29y3ixH/WkyEd91VhME9pATLGloo1kS",
  "wDwRwzWBmiDji+bAp2Nny4hsHg04+8YuaUZGHGXyzz7sX09yAuaWPC7AdkNBfvlu2G5tGlp+lo73ZKJk8VlKdPfdknxgWvFWBpCd",
  "7QIv5LyhVk7Z+m5slFmMC0HjFK8ZYB6AG3jSCSU/sPpl8fvNAPOhjqyW8t3w/yMRTOsjN3yEuafjFzHDaJ5O6W0+AUNuFF9hNnSe",
  "xkYdeAKrWVBC+xDbwSJjfIrNo6JpYppPp0eNQnQH+VZkle7G5WkMNI2MZvNSQlfTcF0FvhrbBSW0y+xq72KjxpmQpjlQsgc1dmui",
  "l2EXEHP75EJwA2hIeR+NMdldykDz+wcOo3XGp0PstXebMnR0xZ1P9OSJRny7qEmdNjeBHGBukOLpydN8v+QmdwsCmMo9DD7NMZnc",
  "4QTw6ZEBJl+KvUFyF8ljoAoRjn/iNDKeTkZJMAywsQublexiowhlf/ThSG5+FytecKMWCDAnmvk8x2TMDN4DYPYXpfzHgSbVe8UW",
  "2NIMzxR8cE0ndU8WCTAnOFMwwiYL3Bh2iqRRSwR4n+2v57mbbpw39PAA2xBPajNNRuFqNlQThMuCUC0FQ3VPluZCOG4Un5qzRnGs",
  "RcXLDYW8qW12US7EaZrjt48oizfxvq8eGuA4g9fLrcupwdwDMhyFoFEOKyG17mVZhU18dH8F2xwppeGaTnNcMDXKL+SqkqMQwu5b",
  "6sk975+9r/an1+G+S0D8i1wIcnopxs9FE0yMjzbuIDUiHI/NiY+xjPT2+YwMy406zBplHFcs7Minz41aRIr7LKG9H9774cQl0AbH",
  "yQ8D39Bsez+8vr8/cjYaVW60kvQ95rgYyRzgQmI2vtItbkZGblSXG3UwR8mCWFij5lEILkLZcxHKWJ8yFak8nRbmQPxUOuXt6+lS",
  "ssGvpFMuvlFIp0Q+MPKBATAABsDfqP57AK67lQHcEcDN+tq02b+vTKfvWehQrXGZLbXCZbbUupbZeu/196wTt9WrOtjWyIWpeTmu",
  "rk3PNPViPV5Ev/+utZKLsruYVL9oHcxTXGq2/nVYW5s2z6+zyW8L1+tefeNq9bVZi/RsCd31tUntT2vR9htXq99un4q1aH5arrBN",
  "G7USFdvtdwIMLUXlWgSAoXWdmQAYAsAQBIAhCABDABgAQ2sFmBYiwlcG3ZOK2jb17wK821WufMKXBt2RAX6xVfv7AO8aWxQlvjfo",
  "Xvhtht01fm8CrI0rtiAYugtp1bi63v0JwLvW2a0CwdAdmN8t8Wuv83sb4F1pnFUFBP3XUprw1bs/BbjVrXEQdAcyu7r9Y4B3u7pu",
  "IegOpG9D+hXAEHT3AsAQAIYgAAxBABgCwBAEgCEIAEMQAIYAMAQBYAgCwBAEgCEADEEAGIIAMASAIQgAQxAAhqA/1f8A/C2X9VwO",
  "QEoAAAAASUVORK5CYII=",
].join("");
const DEFAULT_FOLDERS = { boards: "证据板", notes: "证据板/笔记" };
const SHAPES = { round: "圆角", square: "直角", oval: "椭圆" };
const NATURES = {
  data: { label: "数据（资料）", prompt: "这份材料最重要的主张是什么？我能用自己的话说清楚吗？" },
  information: { label: "信息（认知）", prompt: "我怎样理解这些资料？" },
  knowledge: { label: "知识（观点）", prompt: "基于这些信息，我形成了什么观点？" },
  wisdom: { label: "智慧（判断力）", prompt: "换一个情境，我会怎样判断和行动？" },
};
const DIRECTIONS = { forward: "单向箭头", both: "双向箭头", none: "无向线" };
const LABEL_POSITIONS = { above: "绳上方", inline: "绳中央", below: "绳下方" };
const IMAGE_PATH = /\.(?:apng|avif|bmp|gif|ico|jpe?g|png|svg|webp)(?:$|[?#])/i;
const DEFAULT_TOOLBAR = { x: 0.5, y: 1, width: 246 };
const CARD_MIN_WIDTH = 150;
const CARD_MIN_HEIGHT = 78;
const WINDOWS_RESERVED_NAME = /^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i;
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const KEY_GUIDE = [
  ["空格", "在空白板开始主题"], ["N", "新建笔记"], ["I", "引用已有笔记"],
  ["方向键／Tab", "选择卡片或关系绳"], ["Enter", "打开所选笔记，并在原生编辑器写作"],
  ["Page Up／Page Down", "在所选卡片内翻阅正文"],
  ["Alt+W", "关闭笔记预览并回到证据板"], ["E", "打开详情"], ["T", "直接编辑所选卡片的标签"],
  ["Ctrl+Enter", "保存详情"], ["R", "连接卡片，分别在起点和终点按 Enter"],
  ["Esc", "退出当前操作或关闭弹窗"], ["/", "按标签找卡片"], ["0", "适应画布"],
  ["M", "进入移动模式，按住方向键移动卡片或关系说明"],
  ["Shift+方向键", "临时移动，支持同时按两个方向键"], ["Ctrl+Shift+方向键", "调整卡片尺寸"],
  ["Delete", "从当前证据板移除所选卡片或关系绳"],
  ["B / Alt+↑", "添加子板／返回父板"], ["F", "切换聚焦，点击或用方向键换中心"],
  ["G", "跨板总图"], ["C", "结构检查"], ["Alt+拖动", "解开贴边，移动单张卡片"],
  ["Ctrl+S", "提交正在移动或调整的卡片"], ["?", "打开快速开始与快捷键"],
];

const REVIEW_STAGES = {
  test: { title: "检验观点", nature: null, prompts: ["哪条证据最能支撑我的观点？", "什么反例或条件会使这个观点失效？", "证据有冲突时，我具体还不知道什么？"] },
  revise: { title: "记录修订理由", nature: null, prompts: ["我改变了哪部分理解？", "哪条新证据或反例促使我修改？"] },
  write: { title: "开始写作", nature: null, prompts: ["我想让读者先理解什么？", "我要按什么顺序展开，哪里只需留下疑问？"] },
  method: { title: "提炼方法", nature: "wisdom", prompts: ["下次遇到什么问题，可以采用哪些步骤？", "在什么条件下，这个方法可能不适用？"] },
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function motionAllowed(element) {
  return typeof element.animate === "function" &&
    !element.ownerDocument.defaultView.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

const SCENE_EASING = "cubic-bezier(.22,.75,.24,1)";

function scenePath(data, from, to) {
  if (!data) return null;
  let axis = 0;
  return `path("${data.replace(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi, (number) => {
    const key = axis++ % 2 ? "y" : "x";
    return (Number(number) * from.zoom + from[key] - to[key]) / to.zoom;
  })}")`;
}

function validDisplay(display) {
  const validPart = (part) => {
    switch (part?.kind) {
      case "paragraph": case "excerpt": return typeof part.excerpt === "string";
      case "image": return typeof part.link === "string";
      case "description": return typeof part.markdown === "string";
      default: return false;
    }
  };
  if (display?.kind === "composition") {
    return (display.mode === undefined || display.mode === "document") && typeof display.showTitle === "boolean" &&
      Array.isArray(display.parts) && display.parts.every(validPart);
  }
  return display?.kind === "title" || validPart(display);
}

function compositionFor(display) {
  return display.kind === "composition" ? display : {
    kind: "composition", showTitle: true, parts: display.kind === "title" ? [] : [display],
  };
}

function boardTitle(path) { return path.split("/").at(-1).replace(/\.(?:md|evidenceboard)$/iu, ""); }

function boardFileAt(vault, path) {
  const file = vault.getAbstractFileByPath(path);
  return file instanceof TFile && file.extension === EXTENSION ? file : null;
}

function standaloneImage(markdown) {
  const wiki = markdown.trim().match(/^!\[\[([^\]|#\n]+)(?:[|#][^\]\n]*)?\]\]$/u);
  const inline = markdown.trim().match(/^!\[[^\]\n]*\]\(\s*<?([^>\s)]+)>?(?:\s+"[^"\n]*")?\s*\)$/u);
  return IMAGE_PATH.test(wiki?.[1] ?? inline?.[1] ?? "");
}

function cardFontRange({ width, height }, titleOnly) {
  const minimum = titleOnly ? 15 : 16;
  const upper = titleOnly ? Math.min(width * 0.23, height * 0.46, 96) : Math.min(width * 0.115, height * 0.23, 48);
  return [minimum, Math.max(minimum, Math.floor(upper))];
}

function readBoard(source) {
  const board = JSON.parse(source);
  if (board?.schemaVersion !== 1 || typeof board.id !== "string" || !Array.isArray(board.cards)) {
    throw new Error("证据板文件格式无法识别。");
  }
  const ids = new Set();
  for (const card of board.cards) {
    if (typeof card?.id !== "string" || ids.has(card.id) || typeof card.path !== "string" ||
        (card.kind != null && card.kind !== "board") ||
        ![card.x, card.y, card.width, card.height].every(Number.isFinite) ||
        card.width < CARD_MIN_WIDTH || card.height < CARD_MIN_HEIGHT ||
        !Object.hasOwn(SHAPES, card.shape) || !validDisplay(card.display) ||
        (card.nature != null && !Object.hasOwn(NATURES, card.nature)) ||
        !Array.isArray(card.tags) || card.tags.some((tag) => typeof tag !== "string")) {
      throw new Error("证据板中有无法识别的卡片。");
    }
    ids.add(card.id);
  }
  if (board.topicCardId !== null && !ids.has(board.topicCardId)) {
    throw new Error("证据板的主题卡片引用无效。");
  }
  board.relations ??= [];
  if (!Array.isArray(board.relations)) throw new Error("关系绳格式无法识别。");
  const allIds = new Set(ids);
  for (const relation of board.relations) {
    if (typeof relation?.id !== "string" || allIds.has(relation.id) ||
        typeof relation.path !== "string" || typeof relation.reason !== "string" ||
        relation.from === relation.to || !ids.has(relation.from) || !ids.has(relation.to) ||
        !Object.hasOwn(DIRECTIONS, relation.direction) || !Object.hasOwn(LABEL_POSITIONS, relation.position) ||
        (relation.anchor != null && ![relation.anchor.x, relation.anchor.y].every(Number.isFinite)) ||
        (relation.size != null && (!Number.isFinite(relation.size.width) || !Number.isFinite(relation.size.height) ||
          relation.size.width < CARD_MIN_WIDTH || relation.size.height < CARD_MIN_HEIGHT)) ||
        !validDisplay(relation.display) || !Array.isArray(relation.attachments) ||
        relation.attachments.some((id) => id === relation.from || id === relation.to || !ids.has(id))) {
      throw new Error("证据板中有无法识别的关系绳。");
    }
    allIds.add(relation.id);
  }
  board.docks ??= [];
  if (!Array.isArray(board.docks) || board.docks.some((dock) => !dock || dock.a === dock.b || !ids.has(dock.a) || !ids.has(dock.b))) {
    throw new Error("证据板中的贴边记录无法识别。");
  }
  if (!board.toolbar || ![board.toolbar.x, board.toolbar.y, board.toolbar.width].every(Number.isFinite)) {
    throw new Error("证据板的工具栏位置无效。");
  }
  return board;
}

function serializeBoard(board) {
  return `${JSON.stringify(board, null, 2)}\n`;
}

function newBoard() {
  return {
    schemaVersion: 1,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    topicCardId: null,
    cards: [],
    relations: [],
    docks: [],
    toolbar: { ...DEFAULT_TOOLBAR },
  };
}

function readingExample() {
  const files = new Map();
  const parent = newBoard(), child = newBoard();
  parent.toolbar.width = 414;
  child.toolbar.width = 414;
  const display = { kind: "composition", mode: "document", showTitle: true, parts: [] };
  const note = (folder, title, text) => {
    const path = `${EXAMPLE_FOLDER}/${folder}/${filenameFor(title)}.md`;
    files.set(path, text + "\n");
    return path;
  };
  const card = (board, id, path, nature, x, y, width, height, kind) => {
    board.cards.push({ id, path, x, y, width, height, kind, nature, createdAt: board.createdAt,
      shape: "round", tags: [], display: kind ? { kind: "title" } : display });
  };
  const relate = (board, from, to, reason, details) => {
    board.relations.push({ id: `${from}-${to}`, from, to, reason, direction: "forward", position: "above",
      path: note("关系", reason, noteHeading(reason) + details), createdAt: board.createdAt,
      attachments: [], display: { kind: "title" } });
  };
  const figure = `${EXAMPLE_FOLDER}/附图/复述自检记录.png`;
  files.set(figure, Uint8Array.from(Buffer.from(READING_FIGURE, "base64")).buffer);
  const topic = note("笔记", "读完了，为什么隔天讲不清？",
    "昨天重读一篇文章，划线的位置都很熟悉。今天合上笔记再讲，却说不清作者的结论在什么条件下成立。");
  const observation = note("笔记", "第二天，只说出了主旨",
    `我能说出主旨和一个例子，却漏掉了一条适用条件。\n\n![[${figure}|320]]\n\n这是一组虚构的复述练习记录。`);
  const understanding = note("笔记", "记得位置，讲不出条件",
    "看到划线有熟悉感。合上笔记后能否解释结论，以及能否交代它的适用条件，是另外两件事。");
  const claim = note("笔记", "我以为重读就能记住",
    "**原来的观点**　划线越熟，越像已经理解。\n\n**修正后的观点**　能解释，也要能说清结论的适用条件。");
  const counterexample = note("笔记", "能复述，也会漏条件",
    "第二次复述更流畅，我主动讲了例子。回去核对才发现，仍然漏掉了限制条件。");
  const method = note("笔记", "先复述，再回原文核对",
    "1. 合上笔记，把主旨、例子和适用条件讲一遍。\n2. 打开原文逐条核对，标记遗漏的条件或反例。\n3. 补写解释，再用另一篇文章试一次。");
  const childPath = `${EXAMPLE_FOLDER}/下一次试行.${EXTENSION}`;
  card(parent, "topic", topic, null, 0, -268, 385, 134);
  card(parent, "claim", claim, "knowledge", -400, -60, 352, 174);
  card(parent, "reading", understanding, "information", 0, -60, 350, 168);
  card(parent, "observation", observation, "data", -400, 188, 352, 240);
  card(parent, "counterexample", counterexample, "data", 0, 188, 350, 174);
  card(parent, "method", method, "wisdom", 420, 188, 360, 216);
  card(parent, "trial", childPath, null, 420, 477, 360, 180, "board");
  parent.topicCardId = "topic";
  relate(parent, "topic", "claim", "先写下我原来的判断", "先记录重读带来的熟悉感，再用实际复述检查这个判断。");
  relate(parent, "claim", "observation", "合上笔记，讲给自己听", "用复述主旨、例子和适用条件三个问题检查理解，并保留答不出来的地方。");
  relate(parent, "observation", "reading", "熟悉原文，解释仍会漏掉条件",
    "## 观察\n\n复述时我说出了主旨和例子。对照原文后，发现漏掉了一条适用条件。\n\n## 推理\n\n说出主旨只能说明我记得大意。漏掉适用条件，意味着我可能把结论用到不适用的地方。");
  relate(parent, "reading", "counterexample", "复述流畅仍要核对", "第二次说得更顺，适用条件仍然被漏掉，说明流畅度不能单独用来判断理解。");
  relate(parent, "counterexample", "method", "用反例修正判断方法", "复述后回到原文，逐条检验已经说清的内容，也记录遗漏的适用条件。");
  relate(parent, "method", "trial", "用另一篇文章检验", "把同一篇方法笔记引用到子板，用新的阅读材料检验这套方法。");
  const trial = note("笔记", "用另一篇文章检验", "换一篇文章。合上笔记讲一次，再从原文中逐条圈出主旨、例子和适用条件。");
  const measure = note("笔记", "下一次复述练习的记录",
    "- 哪些内容可以独立讲出来？\n- 哪一条适用条件或反例被漏掉？\n- 方法里的哪一步值得调整？");
  card(child, "trial-topic", trial, null, 0, -82, 320, 152);
  card(child, "trial-method", method, "wisdom", 418, -82, 333, 165);
  card(child, "trial-log", measure, "data", 418, 181, 333, 158);
  child.topicCardId = "trial-topic";
  relate(child, "trial-topic", "trial-method", "用同一份方法开始试行", "这张卡与主板引用同一篇 Markdown 笔记。");
  relate(child, "trial-method", "trial-log", "记录复述和核对的差异", "把复述时说出来的内容和核对后补充的条件分别记下来。");
  files.set(`${EXAMPLE_FOLDER}/从这里开始.md`,
    "# 读完了，为什么隔天讲不清？\n\n1. 打开「阅读后的自检」。选中「第二天，只说出了主旨」，按 Enter 在右侧查看或编辑资料笔记。\n2. 双击「熟悉原文，解释仍会漏掉条件」这条关系绳的说明卡，打开论证笔记。\n3. 选中「能复述，也会漏条件」并按 F 聚焦，再点「先复述，再回原文核对」切换中心。\n4. 按 Esc 回到主板。进入子板「下一次试行」，看两块板共用的判断方法。\n5. 回到主板，点「导出证据板文档」，选择 PDF（含图片）。可以把 PDF 附给 AI，请它根据这份记录追问还有哪些适用条件没有检查。\n");
  files.set(childPath, serializeBoard(child));
  files.set(EXAMPLE_PATH, serializeBoard(parent));
  return files;
}

function checkPathPart(part) {
  if (!part || /[<>:"/\\|?*\u0000-\u001f]/u.test(part) || /[. ]$/u.test(part) ||
      WINDOWS_RESERVED_NAME.test(part)) {
    throw new Error("名称包含 Windows 文件名不支持的字符或保留名称。");
  }
  return part;
}

function filenameFor(title) {
  const name = title.replace(/[<>:"/\\|?*]/gu, (character) => String.fromCharCode(character.charCodeAt(0) + 0xfee0))
    .replace(/[\u0000-\u001f]/gu, " ").replace(/\.+$/u, (dots) => "．".repeat(dots.length));
  return WINDOWS_RESERVED_NAME.test(name) ? `_${name}` : name;
}

function vaultFolder(input) {
  const path = input.trim().replaceAll("\\", "/").replace(/\/+$/, "");
  if (!path) {
    if (input.trim() && input.trim() !== "/") throw new Error("请输入库内相对路径。");
    return "";
  }
  return path.split("/").map(checkPathPart).join("/");
}

function markdownNote(vault, path) {
  const file = vault.getAbstractFileByPath(path);
  return file instanceof TFile && file.extension.toLowerCase() === "md" ? file : null;
}

function noteHeading(title) {
  return `# ${title.replace(/[\\`*_\[\]<>#]/gu, "\\$&")}\n\n`;
}

function editableItems(board) {
  return [...board.cards, ...board.relations];
}

function archiveLinks(app, path, text) {
  const file = markdownNote(app.vault, path);
  const cache = file && app.metadataCache.getFileCache(file);
  const refs = [...(cache?.links ?? []), ...(cache?.embeds ?? [])];
  const found = new Map();
  const add = (raw, link, start, end, label = "") => {
    if (!raw || text.slice(start, end) !== raw) return;
    const split = link.indexOf("#");
    const stem = split < 0 ? link : link.slice(0, split);
    if (!stem) return;
    const target = app.metadataCache.getFirstLinkpathDest(stem, path);
    if (target) found.set(start, { start, end, raw, link, target: target.path, suffix: split < 0 ? "" : link.slice(split), label });
  };
  for (const ref of refs) {
    const alias = ref.original.match(/\|([^\]]+)\]\]$/u)?.[1] ?? ref.original.match(/^!?\[([^\]]*)\]\(/u)?.[1] ?? "";
    add(ref.original, ref.link, ref.position.start.offset, ref.position.end.offset, alias);
  }
  if (!refs.length || !found.size) {
    const tokens = /^(?: {0,3})(?:`{3,}|~{3,}).*$|`+[^`\n]+`+|!?\[\[([^\]|\n]+)(?:\|([^\]\n]+))?\]\]/gmu;
    let fenced = false;
    for (const match of text.matchAll(tokens)) {
      if (/^ {0,3}(?:`{3,}|~{3,})/u.test(match[0])) fenced = !fenced;
      if (!fenced && match[1] !== undefined && !found.has(match.index)) add(match[0], match[1], match.index, match.index + match[0].length, match[2]);
    }
  }
  return [...found.values()].sort((a, b) => b.start - a.start);
}

async function readDocumentBoard(app, file) {
  const root = file.path;
  const boards = [];
  const missingBoards = [];
  const pending = new Set([root]);
  for (const path of pending) {
    const source = path === root ? file : boardFileAt(app.vault, path);
    if (!source) { missingBoards.push([path, "找不到子板文件"]); continue; }
    let board;
    try { board = readBoard(await app.vault.cachedRead(source)); }
    catch (cause) {
      if (path === root) throw cause;
      missingBoards.push([path, "子板文件无法读取"]);
      continue;
    }
    boards.push([path, board]);
    for (const card of board.cards) if (card.kind === "board") pending.add(card.path);
  }
  const paths = new Set(boards.flatMap(([, board]) => editableItems(board)
    .filter((item) => item.kind !== "board").map((item) => item.path)));
  const notes = await Promise.all([...paths].map(async (path) => {
    const file = markdownNote(app.vault, path);
    if (!file) return { path, text: null };
    let text;
    try { text = await app.vault.cachedRead(file); }
    catch { return { path, text: null }; }
    return { path, text, refs: archiveLinks(app, path, text) };
  }));
  return { root, boards, notes, missingBoards };
}

function documentLine(value) {
  return String(value ?? "").replace(/\s+/gu, " ").trim().replace(/[\\*_\[\]<>]/gu, "\\$&");
}

function documentBlock(markdown) {
  const longest = [...markdown.matchAll(/\x60+/gu)].reduce((size, [run]) => Math.max(size, run.length), 2);
  const fence = "\x60".repeat(longest + 1);
  return [fence + "markdown", markdown, fence].join("\n");
}

function boardDocument(app, snapshot, media) {
  const block = media?.block ?? documentBlock;
  const missingBoards = new Map(snapshot.missingBoards);
  const boardIds = new Map([...snapshot.boards, ...missingBoards].map(([path], index) => [path, `B${index + 1}`]));
  const notes = new Map(snapshot.notes.map((note, index) => [note.path, { ...note, id: `N${index + 1}` }]));
  const assets = new Map();
  const boards = new Map();
  let totalCards = 0, totalRelations = 0;
  for (const [path, board] of snapshot.boards) {
    const ordered = [...board.cards].sort((a, b) =>
      Number(b.id === board.topicCardId) - Number(a.id === board.topicCardId) || a.y - b.y || a.x - b.x);
    const cards = new Map(ordered.map((card) => [card.id, { ...card, ref: `C${++totalCards}` }]));
    const relations = board.relations.map((relation) => ({ ...relation, ref: `R${++totalRelations}` }));
    boards.set(path, { ...board, cards, relations });
  }

  const label = (path) => documentLine(boardTitle(path));
  const source = (path) => notes.has(path) ? `[${notes.get(path).id}]` : "";
  const asset = (path, from) => {
    if (!assets.has(path)) assets.set(path, { id: `F${assets.size + 1}`, sources: new Set() });
    const entry = assets.get(path);
    entry.sources.add(from);
    return `[${entry.id}]`;
  };
  const isAttachment = (path) => !/\.(?:md|evidenceboard)$/iu.test(path);
  const attachment = (link, notePath) => {
    if (/^https?:\/\//iu.test(link)) return link;
    const cleanLink = link.split(/[|#]/u)[0];
    return app.metadataCache.getFirstLinkpathDest(cleanLink, notePath)?.path ?? link;
  };
  const addDisplay = (output, item) => {
    const display = compositionFor(item.display);
    const view = display.mode === "document" ? "整篇正文" : display.parts.length ? "自选内容" : "标题";
    output.push(`- 画布展示　${view} · 标题${display.showTitle ? "显示" : "隐藏"}`);
    if (display.mode === "document") return;
    const note = notes.get(item.path);
    const file = markdownNote(app.vault, item.path);
    const sections = note?.text != null && display.parts.some((part) => part.kind === "paragraph") ?
      noteSections(note.text, file && app.metadataCache.getFileCache(file)) : [];
    for (const part of display.parts) {
      if (part.kind === "image") {
        const path = attachment(part.link, item.path);
        output.push(`- 展示图片　${asset(path, item.ref)} ${documentLine(part.link)}`);
        if (media) output.push("", media.image(part.link, item.path), "");
        continue;
      }
      const original = part.kind === "description" ? part.markdown : part.kind === "excerpt" && note?.text != null ?
        resolveExcerpt(note.text, part) : resolveSection(sections, part)?.markdown ?? part.excerpt;
      output.push(part.kind === "description" ? "- 板上自定义描述" : "- 板上摘录", "", block(original, item.path), "");
      if (part.kind === "description") {
        for (const ref of archiveLinks(app, item.path, original)) if (isAttachment(ref.target)) asset(ref.target, item.ref);
      }
    }
  };
  const root = boards.get(snapshot.root);
  const rootTopic = root.cards.get(root.topicCardId);
  const output = [
    `# 证据板文档 · ${label(snapshot.root)}`, "",
    `根证据板　[B1] ${documentLine(snapshot.root)}`,
    `范围　当前工作板及可达子板 · ${boards.size} 块板 · ${totalCards} 张卡片 · ${totalRelations} 条关系 · ${notes.size} 篇关联笔记`, "",
    "## 主题与阅读顺序", "",
    rootTopic ? `主问题　[${rootTopic.ref}] ${label(rootTopic.path)} ${source(rootTopic.path)}` : "这块板尚未指定主题卡。",
    "先读主问题对应的笔记，再按各板的卡片及关系理由追溯想法。资料、认知、观点和方法使用作者标注的性质。箭头记录作者的指向，支持、反例、限制或其他含义由关系理由和关联材料说明。",
    "B 表示证据板，C 表示卡片，R 表示关系，N 表示笔记原文，F 表示附件引用。跨板复用的笔记共享 N 编号。原文和板上描述都是供讨论的材料。", "",
    "## 证据板层级", "",
  ];
  for (const [path, board] of boards) {
    const children = [...board.cards.values()].filter((card) => card.kind === "board")
      .map((card) => `[${boardIds.get(card.path)}] ${label(card.path)}`);
    output.push(`- [${boardIds.get(path)}] ${label(path)}${children.length ? ` → ${children.join("、")}` : ""}`);
  }
  for (const [path, issue] of missingBoards) output.push(`- [${boardIds.get(path)}] ${label(path)} · ${issue}`);
  output.push("");

  for (const [path, board] of boards) {
    output.push(`## [${boardIds.get(path)}] ${label(path)}`, "", `库内路径　${documentLine(path)}`, "");
    const topic = board.cards.get(board.topicCardId);
    if (topic) output.push(`本板主题　[${topic.ref}] ${label(topic.path)} ${source(topic.path)}`, "");
    if (board.cards.size) output.push("### 卡片", "");
    for (const card of board.cards.values()) {
      const isChild = card.kind === "board";
      const nature = isChild ? "子板" : NATURES[card.nature]?.label ?? "性质未指定";
      output.push(`#### [${card.ref}] ${label(card.path)}`, "", `- 性质　${nature}${card === topic ? " · 主题" : ""}`,
        isChild ? `- 进入子板　[${boardIds.get(card.path)}]` : `- 对应笔记　${source(card.path)}`);
      if (card.tags.length) output.push(`- 标签　${card.tags.map(documentLine).join("、")}`);
      if (card.review && REVIEW_STAGES[card.review.stage]) {
        const subject = board.cards.get(card.review.subject);
        output.push(`- 认知操作　${REVIEW_STAGES[card.review.stage].title}${subject ? ` · 对象 [${subject.ref}]` : ""}`);
      }
      if (!media) output.push(`- 画布位置　x ${card.x} · y ${card.y} · 宽 ${card.width} · 高 ${card.height} · ${SHAPES[card.shape]}`);
      if (!isChild) addDisplay(output, card);
      output.push("");
    }
    if (board.relations.length) output.push("### 关系与论证", "");
    for (const relation of board.relations) {
      const a = board.cards.get(relation.from), b = board.cards.get(relation.to);
      const arrow = { forward: "→", both: "↔", none: "—" }[relation.direction];
      output.push(`#### [${relation.ref}] [${a.ref}] ${label(a.path)} ${arrow} [${b.ref}] ${label(b.path)}`, "",
        `- 作者给出的理由　${documentLine(relation.reason) || "尚未填写"}`,
        `- 论证笔记　${source(relation.path)} ${label(relation.path)}`,
        `- 方向与位置　${DIRECTIONS[relation.direction]} · ${LABEL_POSITIONS[relation.position]}`);
      if (relation.attachments.length) output.push(`- 关联材料　${relation.attachments.map((id) => `[${board.cards.get(id).ref}]`).join("、")}`);
      if (relation.anchor && !media) output.push(`- 说明卡位置　x ${relation.anchor.x} · y ${relation.anchor.y}`);
      addDisplay(output, relation);
      output.push("");
    }
    if (board.docks.length) {
      output.push("### 卡片贴边", "", ...board.docks.map(({ a, b }) => `- [${board.cards.get(a).ref}] 与 [${board.cards.get(b).ref}] 贴边`), "");
    }
  }

  if (notes.size) output.push("## 笔记原文", "");
  for (const [path, note] of notes) {
    output.push(`### [${note.id}] ${label(path)}`, "", `库内路径　${documentLine(path)}`, "");
    const references = new Set();
    for (const ref of note.refs ?? []) {
      if (notes.has(ref.target) && ref.target !== path) references.add(source(ref.target));
      else if (boardIds.has(ref.target)) references.add(`[${boardIds.get(ref.target)}]`);
      else if (isAttachment(ref.target)) references.add(asset(ref.target, note.id));
    }
    if (references.size) output.push(`文内引用　${[...references].join("、")}`, "");
    output.push(note.text === null ? "该笔记缺失或无法读取。" : block(note.text, path, true), "");
  }
  if (assets.size) {
    output.push("## 附件索引", "", media ? "可读取的库内图片随正文呈现。音频、视频等其他附件保留引用。" :
      "文档保留附件的来源与引用。需要讨论图像、音频或其他文件的实际内容时，可把对应原件另附到对话。", "");
    for (const [path, item] of assets) output.push(`- [${item.id}] ${documentLine(path)} · 引用处 ${[...item.sources].map((id) => `[${id}]`).join("、")}`);
    output.push("");
  }
  return output.join("\n");
}

const PDF_IMAGE_TYPES = {
  png: "png", jpg: "jpeg", jpeg: "jpeg", gif: "gif", webp: "webp", avif: "avif",
  svg: "svg+xml", bmp: "bmp", ico: "x-icon", apng: "apng",
};
const PDF_DATA_IMAGE = /^data:image\/(?:png|jpeg|gif|webp|avif|svg\+xml|bmp|x-icon|apng);base64,/iu;
const PDF_REMOTE_IMAGE = /^(?:https?:)?\/\//iu;

const PDF_STYLES = `
  @page { size: A4; }
  * { box-sizing: border-box; }
  html { color: #24352e; background: white; }
  body { margin: 0; font: 10.5pt/1.58 "Microsoft YaHei UI", "Microsoft YaHei", sans-serif; overflow-wrap: anywhere; }
  h1, h2, h3, h4, h5, h6 { break-after: avoid; line-height: 1.35; color: #284d3d; }
  h1 { margin: 0 0 12pt; padding-bottom: 10pt; border-bottom: 2pt solid #486c58; font-size: 21pt; }
  h2 { margin: 17pt 0 8pt; padding-top: 7pt; border-top: 1px solid #ceddd2; font-size: 15pt; }
  h3 { margin: 13pt 0 5pt; font-size: 12pt; }
  h4, h5, h6 { margin: 10pt 0 4pt; font-size: 10.5pt; }
  p { margin: 5pt 0 7pt; orphans: 2; widows: 2; }
  ul, ol { margin: 3pt 0 8pt; padding-left: 19pt; }
  li { padding-bottom: 1pt; }
  .eb-pdf-note { margin: 5pt 0 11pt; padding: 1pt 0 1pt 9pt; border-left: 2px solid #c4d6c8; }
  .eb-pdf-note h1, .eb-pdf-note h2 { margin: 6pt 0; padding: 0; border: 0; font-size: 13pt; }
  blockquote, .callout { margin: 7pt 0; padding: 4pt 9pt; border-left: 2px solid #9eb9a5; background: #f3f7f3; }
  code { font-family: Consolas, "Microsoft YaHei", monospace; }
  pre { padding: 6pt; white-space: pre-wrap; background: #f2f5f2; }
  table { width: 100%; border-collapse: collapse; margin: 7pt 0; }
  tr { break-inside: avoid; }
  th, td { border: 1px solid #d2dfd6; padding: 4pt 6pt; text-align: left; vertical-align: top; }
  th { background: #eff5ef; }
  a { color: #315e49; }
  hr { border: 0; border-top: 1px solid #d2dfd6; }
  .eb-pdf-picture { display: block; break-inside: avoid; margin: 8pt 0; }
  .eb-pdf-picture img { display: block; max-width: 100%; max-height: 117mm; width: auto; height: auto; object-fit: contain; }
  .eb-pdf-caption { display: block; margin-top: 4pt; color: #56695d; font-size: 8.5pt; }
`;

function pdfImageResolver(app) {
  const resources = new Map();
  const cache = new Map();
  const uri = (source) => source.split(/[?#]/u)[0];
  for (const file of app.vault.getFiles()) {
    if (Object.hasOwn(PDF_IMAGE_TYPES, file.extension.toLowerCase())) resources.set(uri(app.vault.getResourcePath(file)), file);
  }
  const fileFor = (link, sourcePath) => {
    if (!link) return null;
    if (/^app:/iu.test(link)) return resources.get(uri(link)) ?? null;
    if (/^(?:[a-z]+:|\/\/)/iu.test(link)) return null;
    let name = link.split(/[|#?]/u)[0];
    try { name = decodeURIComponent(name); } catch { /* Keep the original path. */ }
    const file = app.metadataCache.getFirstLinkpathDest(name, sourcePath) ?? app.vault.getAbstractFileByPath(name);
    return file instanceof TFile && Object.hasOwn(PDF_IMAGE_TYPES, file.extension.toLowerCase()) ? file : null;
  };
  return async (link, sourcePath) => {
    if (PDF_DATA_IMAGE.test(link)) return { data: link };
    const file = fileFor(link, sourcePath);
    if (!file) return null;
    if (!cache.has(file.path)) {
      cache.set(file.path, app.vault.readBinary(file).then((bytes) => ({
        data: `data:image/${PDF_IMAGE_TYPES[file.extension.toLowerCase()]};base64,${Buffer.from(bytes).toString("base64")}`,
        title: file.basename,
      })).catch(() => null));
    }
    return cache.get(file.path);
  };
}

async function pdfPicture(doc, resolveImage, link, sourcePath, alt) {
  const local = await resolveImage(link, sourcePath);
  const figure = doc.createElement("span");
  figure.className = "eb-pdf-picture";
  if (!local) {
    const online = PDF_REMOTE_IMAGE.test(link);
    figure.textContent = online ? "在线图片 · " : `图片无法读取${link || alt ? ` · ${alt || link}` : ""}`;
    if (online) {
      const reference = doc.createElement("a");
      reference.href = link.startsWith("//") ? `https:${link}` : link;
      reference.textContent = alt ? `${alt} · ${link}` : link;
      figure.append(reference);
    }
    return figure;
  }
  const image = doc.createElement("img");
  const label = alt && !IMAGE_PATH.test(alt) && !/^\d+(?:x\d+)?$/iu.test(alt) ? alt : local.title;
  image.src = local.data;
  image.alt = label || "笔记图片";
  figure.append(image);
  if (label) {
    const caption = doc.createElement("span");
    caption.className = "eb-pdf-caption";
    caption.textContent = label;
    figure.append(caption);
  }
  return figure;
}

function pdfLocalMarkdown(markdown) {
  const reference = new Map();
  for (const match of markdown.matchAll(/^ {0,3}\[([^\]\n]+)\]:[ \t]*<?((?:https?:)?\/\/[^>\s]+)>?/gimu)) {
    reference.set(match[1].trim().toLowerCase(), match[2]);
  }
  const remoteLabel = (label, url) => `[在线图片 · ${label || url}](<${url.startsWith("//") ? `https:${url}` : url}>)`;
  let fence = "";
  return markdown.split("\n").map((line) => {
    const run = line.match(/^ {0,3}(`{3,}|~{3,})/u)?.[1];
    if (run) {
      if (!fence) fence = run;
      else if (run[0] === fence[0] && run.length >= fence.length) fence = "";
      return line;
    }
    if (fence) return line;
    return line.replace(/(`+)([^\n]*?)\1|!\[([^\]\n]*)\]\(\s*<?((?:https?:)?\/\/[^>\s)]+)>?(?:\s+"[^"\n]*")?\s*\)|!\[([^\]\n]*)\]\[([^\]\n]*)\]/giu,
      (raw, code, _literal, inlineLabel, url, alt, id) => {
        if (code) return raw;
        if (url) return remoteLabel(inlineLabel, url);
        const target = reference.get((id || alt).trim().toLowerCase());
        return target ? remoteLabel(alt, target) : raw;
      });
  }).join("\n");
}

async function renderPdfDocument(app, snapshot, owner) {
  // An inert document provides HTML layout markup without loading note resources.
  const doc = owner.implementation.createHTMLDocument("证据板文档");
  const component = new Component();
  const resolveImage = pdfImageResolver(app);
  const markers = new Map();
  const prefix = "EvidencePrint" + crypto.randomUUID().replaceAll("-", "");
  const marker = (value) => {
    const id = prefix + "Section" + markers.size;
    markers.set(id, value);
    return id;
  };
  const media = {
    block: (markdown, path, rawNote = false) => marker({ markdown, path, rawNote }),
    image: (link, path) => marker({ link, path }),
  };
  const content = doc.createElement("main");
  doc.body.append(content);
  component.load();
  try {
    await MarkdownRenderer.render(app, boardDocument(app, snapshot, media), content, snapshot.root, component);
    for (const paragraph of content.querySelectorAll("p")) {
      const entry = markers.get(paragraph.textContent);
      if (!entry) continue;
      if (entry.link) {
        paragraph.replaceWith(await pdfPicture(doc, resolveImage, entry.link, entry.path));
        continue;
      }
      const section = doc.createElement("section");
      section.className = "eb-pdf-note";
      const markdown = entry.rawNote ? entry.markdown.slice(getFrontMatterInfo(entry.markdown).contentStart) : entry.markdown;
      await MarkdownRenderer.render(app, pdfLocalMarkdown(markdown), section, entry.path, component);
      for (const embed of section.querySelectorAll(".internal-embed[src]")) {
        if (!section.contains(embed)) continue;
        const link = embed.getAttribute("src");
        if (!IMAGE_PATH.test(link.split(/[|#]/u)[0]) && !embed.querySelector("img")) continue;
        embed.replaceWith(await pdfPicture(doc, resolveImage, link, entry.path, embed.querySelector("img")?.alt));
      }
      for (const image of section.querySelectorAll("img")) {
        const link = image.getAttribute("src") ?? "";
        if (!PDF_DATA_IMAGE.test(link)) image.replaceWith(await pdfPicture(doc, resolveImage, link, entry.path, image.alt));
      }
      paragraph.replaceWith(section);
    }
    for (const dangerous of content.querySelectorAll("script, iframe, object, embed, link, style, form, meta, base, video, audio, source")) dangerous.remove();
    for (const element of content.querySelectorAll("*")) {
      for (const attribute of [...element.attributes]) {
        if (/^on/iu.test(attribute.name) || /^(?:style|srcset)$/iu.test(attribute.name) ||
            (/^(?:href|xlink:href)$/iu.test(attribute.name) && !/^(?:https?:\/\/|mailto:|#)/iu.test(attribute.value))) {
          element.removeAttribute(attribute.name);
        }
      }
    }
    return `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
      <title>证据板文档</title><style>${PDF_STYLES}</style></head><body>${content.outerHTML}</body></html>`;
  } finally {
    component.unload();
  }
}

async function printPdf(html, owner) {
  let BrowserWindow;
  try { BrowserWindow = require("@electron/remote").BrowserWindow; }
  catch { /* Older desktop builds may expose the window through Electron itself. */ }
  if (!BrowserWindow) {
    try { BrowserWindow = require("electron").remote?.BrowserWindow; }
    catch { /* The runtime does not expose the desktop API. */ }
  }
  if (!BrowserWindow) throw new Error("当前 Obsidian 桌面版无法使用 PDF 打印。");
  const win = owner.defaultView;
  const url = win.URL.createObjectURL(new win.Blob([html], { type: "text/html;charset=utf-8" }));
  let printer;
  let deadline;
  try {
    printer = new BrowserWindow({ show: false, focusable: false, skipTaskbar: true, width: 960, height: 1200,
      webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false, javascript: false, devTools: false } });
    const bytes = await Promise.race([
      (async () => {
        await printer.loadURL(url);
        return printer.webContents.printToPDF({
          pageSize: "A4", preferCSSPageSize: true, printBackground: true, displayHeaderFooter: true,
          margins: { top: .62, bottom: .66, left: .68, right: .68 },
          headerTemplate: "<span></span>",
          footerTemplate: '<div style="width:100%;text-align:center;font:9px sans-serif;color:#56695d"><span class="pageNumber"></span> / <span class="totalPages"></span></div>',
        });
      })(),
      new Promise((_, reject) => { deadline = setTimeout(() => reject(new Error("PDF 排版超时，请重试。")), 45000); }),
    ]);
    const result = Uint8Array.from(bytes);
    if (String.fromCharCode(...result.slice(0, 5)) !== "%PDF-") throw new Error("未能生成有效的 PDF 文件。");
    return result.buffer;
  } finally {
    clearTimeout(deadline);
    try { if (printer && !printer.isDestroyed()) printer.destroy(); }
    finally { win.URL.revokeObjectURL(url); }
  }
}

function guideContent(parent, createBoard, openExample) {
  const steps = parent.createEl("ol", { cls: "eb-guide-steps" });
  for (const [title, detail] of [
    ["从一个问题开始", "新建证据板，按空格写下你现在想弄明白的问题。"],
    ["让笔记各说一件事", "按 N 新建，按 I 引用。双击或按 Enter 写作。用 E 标记性质，把资料与自己的理解贴在一起。"],
    ["写清为什么有关", "按 R 选择两张卡，在它们旁边写下一句理由。按 F 聚焦，沿着关系继续看。"],
    ["把整块证据板变成文档", "用工具栏的「导出证据板文档」，把主题、关系、笔记正文与子板交给阅读者。"],
  ]) {
    const step = steps.createEl("li");
    step.createEl("strong", { text: title });
    step.createEl("p", { text: detail });
  }
  if (createBoard || openExample) {
    const actions = parent.createDiv({ cls: "eb-inline-actions" });
    if (createBoard) actions.createEl("button", { text: "新建证据板", cls: "mod-cta", attr: { type: "button" } })
      .addEventListener("click", createBoard);
    if (openExample) actions.createEl("button", { text: "打开阅读示例", attr: { type: "button" } })
      .addEventListener("click", openExample);
  }
  const details = parent.createEl("details", { cls: "eb-guide-keys" });
  details.createEl("summary", { text: "键盘快捷键" });
  const list = details.createEl("dl", { cls: "eb-keys" });
  for (const [key, action] of KEY_GUIDE) {
    list.createEl("dt").createEl("kbd", { text: key });
    list.createEl("dd", { text: action });
  }
}

function svgElement(parent, name, attributes) {
  const element = parent.ownerDocument.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, String(value));
  parent.appendChild(element);
  return element;
}

function cardCenter(card) {
  return { x: card.x + card.width / 2, y: card.y + card.height / 2 };
}

function cardEdge(card, center, toward) {
  const dx = toward.x - center.x;
  const dy = toward.y - center.y;
  const x = (2 * dx) / card.width;
  const y = (2 * dy) / card.height;
  const distance = card.shape === "oval" ? Math.hypot(x, y) : Math.max(Math.abs(x), Math.abs(y));
  return distance ? { x: center.x + dx / distance, y: center.y + dy / distance } : center;
}

function curvePoint({ start, bend, end }, t) {
  const u = 1 - t;
  return { x: u * u * start.x + 2 * u * t * bend.x + t * t * end.x,
    y: u * u * start.y + 2 * u * t * bend.y + t * t * end.y };
}

function ropeCurve(from, to, target, anchor = null) {
  const start = cardEdge(from, cardCenter(from), target);
  const end = cardEdge(to, cardCenter(to), target);
  const bend = anchor ? { x: 2 * anchor.x - (start.x + end.x) / 2, y: 2 * anchor.y - (start.y + end.y) / 2 } : target;
  return { start, bend, end };
}

function curveData({ start, bend, end }) {
  return `M ${start.x} ${start.y} Q ${bend.x} ${bend.y} ${end.x} ${end.y}`;
}

function segmentHitsBox(a, b, box) {
  let enter = 0, leave = 1;
  for (const [axis, size] of [["x", "width"], ["y", "height"]]) {
    const low = box[axis] - 5, high = box[axis] + box[size] + 5;
    const motion = b[axis] - a[axis];
    if (Math.abs(motion) < .01) {
      if (a[axis] < low || a[axis] > high) return false;
    } else {
      const start = (low - a[axis]) / motion, end = (high - a[axis]) / motion;
      enter = Math.max(enter, Math.min(start, end));
      leave = Math.min(leave, Math.max(start, end));
      if (enter > leave) return false;
    }
  }
  return true;
}

function curvesCross(a, b, c, d) {
  const area = (p, q, r) => (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
  return area(a, b, c) * area(a, b, d) < 0 && area(c, d, a) * area(c, d, b) < 0;
}

function routeCurve(from, to, target, obstacles, crossings = []) {
  const a = cardCenter(from), b = cardCenter(to);
  const dx = b.x - a.x, dy = b.y - a.y;
  const distance = Math.hypot(dx, dy) || 1;
  const nearby = obstacles.filter((box) => box.x < Math.max(a.x, b.x, target.x) + 225 &&
    box.x + box.width > Math.min(a.x, b.x, target.x) - 225 &&
    box.y < Math.max(a.y, b.y, target.y) + 225 && box.y + box.height > Math.min(a.y, b.y, target.y) - 225);
  let result, best = Infinity;
  for (const offset of [0, 54, -54, 102, -102, 150, -150, 220, -220]) {
    const alternative = { x: target.x - dy / distance * offset, y: target.y + dx / distance * offset };
    const curve = ropeCurve(from, to, alternative);
    const samples = Array.from({ length: 7 }, (_, index) => curvePoint(curve, index / 6));
    let penalty = Math.abs(offset) * .16;
    for (let i = 1; i < samples.length && penalty < best; i++) {
      const start = samples[i - 1], end = samples[i];
      for (const box of nearby) if (segmentHitsBox(start, end, box)) penalty += 80;
      for (const other of crossings) if (curvesCross(start, end, other.start, other.end)) penalty += 23;
    }
    if (penalty < best) { result = curve; best = penalty; }
    if (!best) break;
  }
  return result;
}

function directionOf(keys) {
  let x = 0, y = 0;
  for (const key of keys) {
    x += ARROWS[key][0];
    y += ARROWS[key][1];
  }
  const length = Math.hypot(x, y) || 1;
  return { x: x / length, y: y / length };
}

function removeFromBoard(board, id) {
  board.cards = board.cards.filter((card) => card.id !== id);
  board.relations = board.relations.filter((relation) => relation.id !== id && relation.from !== id && relation.to !== id);
  for (const relation of board.relations) relation.attachments = relation.attachments.filter((attachment) => attachment !== id);
  board.docks = board.docks.filter((dock) => dock.a !== id && dock.b !== id);
  if (board.topicCardId === id) board.topicCardId = null;
}

function boxesOverlap(a, b, gap = 0) {
  return Math.abs(a.x - b.x) < (a.width + b.width) / 2 + gap &&
    Math.abs(a.y - b.y) < (a.height + b.height) / 2 + gap;
}

function spreadBoxes(points, gap, passes) {
  for (let pass = 0; pass < passes; pass++) {
    const row = points.map((point) => ({ point, left: point.x - point.width / 2, right: point.x + point.width / 2 }))
      .sort((a, b) => a.left - b.left);
    let moved = false;
    for (const [index, { point: a, right }] of row.entries()) {
      for (let next = index + 1; next < row.length && row[next].left < right + gap; next++) {
        const b = row[next].point;
        if (!boxesOverlap(a, b, gap) || (a.fixed && b.fixed)) continue;
        const dx = b.x - a.x, dy = b.y - a.y;
        const x = (a.width + b.width) / 2 + gap - Math.abs(dx);
        const y = (a.height + b.height) / 2 + gap - Math.abs(dy);
        const axis = x < y ? "x" : "y";
        const delta = ((axis === "x" ? x : y) + .05) * (Math.sign(axis === "x" ? dx : dy) || 1);
        if (!a.fixed) a[axis] -= delta * (b.fixed ? 1 : .5);
        if (!b.fixed) b[axis] += delta * (a.fixed ? 1 : .5);
        moved = true;
      }
    }
    if (!moved) break;
  }
}

function placeBox(box, obstacles, gap) {
  const isFree = (x, y) => {
    const candidate = { x, y, width: box.width, height: box.height };
    return !obstacles.some((other) => boxesOverlap(candidate, other, gap));
  };
  if (isFree(box.x, box.y)) return box;
  const stride = Math.max(16, Math.min(box.width, box.height) / 3);
  for (let ring = 1; ring <= 10; ring++) {
    const radius = ring * stride;
    const steps = Math.max(8, ring * 5);
    for (let i = 0; i < steps; i++) {
      const angle = i * 2 * Math.PI / steps;
      const x = box.x + Math.cos(angle) * radius, y = box.y + Math.sin(angle) * radius;
      if (isFree(x, y)) return { ...box, x, y };
    }
  }
  const right = obstacles.reduce((edge, other) => Math.max(edge, other.x + other.width / 2), box.x);
  return { ...box, x: right + gap + box.width / 2 + 1 };
}

function focusCardSize(card, featured) {
  const weight = card.kind === "board" ? 1.14 : card.nature === "knowledge" || card.nature === "wisdom" ? 1.06 : 1;
  const width = (featured ? clamp(card.width * 1.24, 278, 440) : clamp(card.width * .82, 152, 250)) * weight;
  const height = clamp(width * card.height / card.width, featured ? 112 : 70, featured ? 270 : 169);
  return { width, height };
}

function focusScene(board, centerId) {
  const cards = new Map(board.cards.map((card) => [card.id, card]));
  const center = cards.get(centerId);
  const centerRope = board.relations.find((relation) => relation.id === centerId);
  const included = new Set(center ? [centerId] : []);
  const bounds = (relation) => [cardCenter(cards.get(relation.from)), cardCenter(cards.get(relation.to))];
  const midpoint = (relation) => {
    const [a, b] = bounds(relation);
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };
  const origin = center ? cardCenter(center) : centerRope.anchor ?? midpoint(centerRope);
  for (const { id, from, to, attachments } of board.relations) {
    if (centerRope ? id !== centerId : from !== centerId && to !== centerId && !attachments.includes(centerId)) continue;
    for (const id of [from, to, ...attachments]) included.add(id);
  }
  for (const { a, b } of board.docks) {
    if (a === centerId) included.add(b);
    if (b === centerId) included.add(a);
  }
  const project = (point) => {
    const x = point.x - origin.x, y = point.y - origin.y;
    const radius = Math.hypot(x, y);
    const scale = radius ? 305 * Math.asinh(radius / 275) / radius : 1;
    return { x: x * scale, y: y * scale };
  };
  const points = [...included].map((id) => {
    const card = cards.get(id);
    return { id, ...project(cardCenter(card)), ...focusCardSize(card, id === centerId), fixed: id === centerId };
  });
  const relationSize = centerRope && focusCardSize(centerRope.size ?? { width: 226, height: 98 }, true);
  if (centerRope) points.unshift({ id: centerId, x: 0, y: 0, ...relationSize, fixed: true });
  spreadBoxes(points, 32, 38);
  const placed = [];
  const positions = new Map();
  for (const point of points) {
    const box = placeBox(point, placed, 30);
    placed.push(box);
    if (cards.has(box.id)) {
      const { x, y, width, height } = box;
      positions.set(box.id, { ...cards.get(box.id), x: x - width / 2, y: y - height / 2, width, height });
    }
  }
  const ropes = new Set();
  const anchors = new Map();
  for (const relation of board.relations) {
    if (!included.has(relation.from) || !included.has(relation.to)) continue;
    ropes.add(relation.id);
    if (relation.anchor) anchors.set(relation.id, project(relation.anchor));
  }
  if (centerRope) anchors.set(centerId, { x: 0, y: 0 });
  return { positions, ropes, anchors, relationSize, centerRope: centerRope?.id };
}

function dockedIds(board, origin) {
  const neighbors = new Map();
  for (const { a, b } of board.docks) {
    if (!neighbors.has(a)) neighbors.set(a, []);
    if (!neighbors.has(b)) neighbors.set(b, []);
    neighbors.get(a).push(b);
    neighbors.get(b).push(a);
  }
  const seen = new Set([origin]);
  for (const id of seen) for (const next of neighbors.get(id) ?? []) seen.add(next);
  return seen;
}

function sideOverlap(a, b, axis) {
  const [position, size] = axis === "x" ? ["y", "height"] : ["x", "width"];
  return Math.min(a[position] + a[size], b[position] + b[size]) - Math.max(a[position], b[position]);
}

function findSnap(card, candidates, zoom) {
  const maximum = 12 / zoom;
  let edge = null;
  const align = {};
  const sides = { x: "width", y: "height" };
  for (const target of candidates) {
    for (const [axis, size] of Object.entries(sides)) {
      const overlap = sideOverlap(card, target, axis);
      if (overlap >= Math.min(22, (axis === "x" ? card.height : card.width) / 3)) {
        for (const [delta, line] of [[target[axis] - card[axis] - card[size], target[axis]],
          [target[axis] + target[size] - card[axis], target[axis] + target[size]]]) {
          if (Math.abs(delta) <= maximum && (!edge || Math.abs(delta) < Math.abs(edge.delta))) edge = { axis, delta, line, target };
        }
      }
      if (overlap < -280 / zoom) continue;
      for (const frac of [0, 0.5, 1]) {
        const line = target[axis] + target[size] * frac;
        const delta = line - card[axis] - card[size] * frac;
        if (Math.abs(delta) <= 7 / zoom && (!align[axis] || Math.abs(delta) < Math.abs(align[axis].delta))) align[axis] = { delta, line, target };
      }
    }
  }
  if (edge) align[edge.axis] = edge;
  return { x: align.x?.delta ?? 0, y: align.y?.delta ?? 0, guideX: align.x, guideY: align.y, dock: edge?.target.id };
}

function touch(a, b) {
  return [["x", "width"], ["y", "height"]].some(([axis, size]) => sideOverlap(a, b, axis) > 0 &&
    (Math.abs(a[axis] + a[size] - b[axis]) <= 1 || Math.abs(b[axis] + b[size] - a[axis]) <= 1));
}

function pruneDocks(board) {
  const cards = new Map(board.cards.map((card) => [card.id, card]));
  board.docks = board.docks.filter(({ a, b }) => cards.has(a) && cards.has(b) && touch(cards.get(a), cards.get(b)));
}

function containsBoard(index, start, goal) {
  const seen = new Set([start]);
  for (const path of seen) {
    if (path === goal) return true;
    for (const card of index.get(path)?.cards ?? []) if (card.kind === "board") seen.add(card.path);
  }
  return false;
}

function collectGraph(index) {
  const nodes = new Map();
  const edges = [];
  const memberships = new Map();
  for (const path of index.keys()) nodes.set(path, { path, title: boardTitle(path), kind: "board", boards: new Set() });
  for (const [path, board] of index) {
    const children = new Set();
    for (const card of board.cards) {
      if (card.kind === "board") { if (nodes.has(card.path) && card.path !== path) children.add(card.path); continue; }
      if (!memberships.has(card.path)) memberships.set(card.path, new Set());
      memberships.get(card.path).add(path);
    }
    for (const child of children) {
      nodes.get(child).boards.add(path);
      edges.push({ from: path, to: child, kind: "child" });
    }
  }
  for (const [path, boards] of memberships) {
    if (boards.size < 2) continue;
    nodes.set(path, { path, title: boardTitle(path), kind: "note", boards });
    for (const board of boards) edges.push({ from: board, to: path, kind: "contains" });
  }
  return { nodes, edges };
}

function graphLabel(node) {
  const chars = Array.from(node.title);
  return chars.length > 18 ? `${chars.slice(0, 17).join("")}…` : node.title;
}

function graphLinks(edges) {
  const pairs = new Map();
  const priority = { contains: 0, child: 1 };
  for (const edge of edges) {
    if (edge.from === edge.to) continue;
    const key = JSON.stringify([edge.from, edge.to].sort());
    const previous = pairs.get(key);
    if (!previous || priority[edge.kind] > priority[previous.kind]) pairs.set(key, edge);
  }
  return [...pairs.values()];
}

function graphFocusPositions(positions, center, neighbors) {
  const origin = positions.get(center);
  const points = [{ ...origin, x: 0, y: 0, width: origin.width * 1.33, height: 66, fixed: true }];
  for (const [index, path] of [...neighbors].entries()) {
    const point = positions.get(path);
    if (!point || path === center) continue;
    const dx = point.x - origin.x, dy = point.y - origin.y;
    const distance = Math.hypot(dx, dy);
    const angle = distance ? Math.atan2(dy, dx) : index * 2.39996;
    const radius = Math.max(94 + (origin.width + point.width) * .10, 95 + Math.min(145, 66 * Math.log1p(distance / 145)));
    points.push({ ...point, x: Math.cos(angle) * radius, y: Math.sin(angle) * radius, width: point.width * 1.15 });
  }
  spreadBoxes(points, 20, 32);
  const placed = [];
  for (const point of points) placed.push(placeBox(point, placed, 18));
  return new Map(placed.map((point) => [point.path, point]));
}

function graphDragStep(points, grabbed, neighbors, original, strength) {
  const maxDistance = Math.max(240, grabbed.width * 1.5);
  const nearby = [...points.values()].filter((point) => point !== grabbed &&
    Math.abs(point.x - grabbed.x) < maxDistance && Math.abs(point.y - grabbed.y) < maxDistance)
    .sort((a, b) => Math.hypot(a.x - grabbed.x, a.y - grabbed.y) - Math.hypot(b.x - grabbed.x, b.y - grabbed.y))
    .slice(0, 52);
  const changed = new Set([grabbed.path]);
  const anchor = original.get(grabbed.path);
  const settled = nearby.map((point) => {
    const copy = { ...point, fixed: false };
    if (!neighbors.has(point.path) || strength === 0) return copy;
    const old = original.get(point.path) ?? point;
    const rest = Math.max(80, Math.hypot(old.x - anchor.x, old.y - anchor.y));
    const dx = grabbed.x - point.x, dy = grabbed.y - point.y;
    const distance = Math.hypot(dx, dy) || 1;
    const pull = Math.min(8, Math.max(0, distance - rest) * .12 * strength);
    copy.x += dx * pull / distance;
    copy.y += dy * pull / distance;
    return copy;
  });
  spreadBoxes([{ ...grabbed, fixed: true }, ...settled], 13, 2);
  for (const [index, point] of nearby.entries()) {
    const { x, y } = settled[index];
    if (x === point.x && y === point.y) continue;
    if (!original.has(point.path)) original.set(point.path, { x: point.x, y: point.y });
    point.x = x;
    point.y = y;
    changed.add(point.path);
  }
  return changed;
}

function layoutGraph(graph) {
  const nodes = [...graph.nodes.values()].sort((a, b) => a.path.localeCompare(b.path, "zh"));
  const positions = new Map();
  const adjacent = new Map(nodes.map(({ path }) => [path, new Set()]));
  const links = graphLinks(graph.edges);
  for (const { from, to } of links) { adjacent.get(from).add(to); adjacent.get(to).add(from); }
  const unsorted = new Set(nodes.map(({ path }) => path));
  const components = [];
  for (const node of nodes) {
    if (!unsorted.delete(node.path)) continue;
    const members = new Set([node.path]);
    for (const path of members) {
      for (const other of adjacent.get(path)) if (unsorted.delete(other)) members.add(other);
    }
    const component = { members, points: [], springs: [] };
    components.push(component);
  }
  const ownerOf = new Map(components.flatMap((component) => [...component.members].map((path) => [path, component])));
  for (const node of nodes) {
    const width = Math.max(56, [...graphLabel(node)].reduce((sum, char) => sum + (/^[\x00-\x7f]$/.test(char) ? 7.5 : 13), 14));
    const point = { path: node.path, x: 0, y: 0, width, height: 53, node };
    positions.set(node.path, point);
    ownerOf.get(node.path).points.push(point);
  }
  for (const edge of links) {
    const a = positions.get(edge.from), b = positions.get(edge.to);
    ownerOf.get(edge.from).springs.push({ a, b, kind: edge.kind });
  }
  for (const component of components) {
    const { points, springs } = component;
    const boards = points.filter(({ node }) => node.kind === "board");
    const counts = new Map();
    const columns = Math.ceil(Math.sqrt(boards.length)) || 1;
    for (const [index, board] of boards.entries()) {
      board.x = (index % columns) * 300;
      board.y = Math.floor(index / columns) * 230;
    }
    for (const point of points) {
      if (point.node.kind === "board") continue;
      const parents = [...point.node.boards].sort();
      const owner = parents[0];
      const index = counts.get(owner) ?? 0;
      counts.set(owner, index + 1);
      const center = parents.reduce((sum, path) => {
        const board = positions.get(path);
        return { x: sum.x + board.x, y: sum.y + board.y };
      }, { x: 0, y: 0 });
      const angle = index * 2.39996;
      const distance = 80 + Math.sqrt(index) * 48;
      point.x = center.x / (parents.length || 1) + Math.cos(angle) * distance;
      point.y = center.y / (parents.length || 1) + Math.sin(angle) * distance;
    }
    const origin = points.map(({ x, y }) => ({ x, y }));
    const rounds = points.length > 450 ? 28 : 60;
    for (let pass = 0; pass < rounds; pass++) {
      const cooling = 1 - .7 * pass / rounds;
      for (const { a, b, kind } of springs) {
        if (a === b) continue;
        const dx = b.x - a.x, dy = b.y - a.y, distance = Math.hypot(dx, dy) || 1;
        const rest = kind === "child" ? 235 : Math.max(100, (a.width + b.width) * .55);
        const force = clamp((distance - rest) * .037 * cooling, -12, 12) / distance;
        a.x += dx * force; a.y += dy * force;
        b.x -= dx * force; b.y -= dy * force;
      }
      for (const [index, point] of points.entries()) {
        const pull = point.node.kind === "board" ? .027 : .009;
        point.x += (origin[index].x - point.x) * pull;
        point.y += (origin[index].y - point.y) * pull;
      }
      spreadBoxes(points, 27 * cooling + 13, 1);
    }
    spreadBoxes(points, 15, 12);
    const occupied = [];
    for (const point of [...boards, ...points.filter(({ node }) => node.kind === "note")]) {
      Object.assign(point, placeBox(point, occupied, 14));
      occupied.push(point);
    }
    component.bounds = boxBounds(points);
  }
  const lineWidth = Math.max(420, Math.sqrt(components.reduce((sum, { bounds }) => sum + (bounds.width + 80) * (bounds.height + 80), 0)) * 1.37);
  let x = 0, y = 0, rowHeight = 0;
  for (const { points, bounds } of components.sort((a, b) => b.bounds.height - a.bounds.height)) {
    if (x && x + bounds.width > lineWidth) { x = 0; y += rowHeight + 70; rowHeight = 0; }
    for (const point of points) {
      point.x += x - bounds.x;
      point.y += y - bounds.y;
    }
    x += bounds.width + 76;
    rowHeight = Math.max(rowHeight, bounds.height);
  }
  return positions;
}

function boxBounds(points) {
  let left = Infinity, top = Infinity, right = -Infinity, bottom = -Infinity;
  for (const box of points) {
    left = Math.min(left, box.x - box.width / 2);
    right = Math.max(right, box.x + box.width / 2);
    top = Math.min(top, box.y - box.height / 2);
    bottom = Math.max(bottom, box.y + box.height / 2);
  }
  return left === Infinity ? { x: 0, y: 0, width: 1, height: 1 } :
    { x: left, y: top, width: right - left, height: bottom - top };
}

function drawBoardPreview(container, board, title) {
  const cards = new Map(board.cards.map((card) => [card.id, card]));
  const bounds = boxBounds(board.cards.map((card) => ({ ...card, ...cardCenter(card) })));
  const inset = 20;
  const svg = svgElement(container, "svg", {
    class: "eb-child-preview", role: "img", "aria-label": `${title}的画布预览`,
    viewBox: `${bounds.x - inset} ${bounds.y - inset} ${bounds.width + inset * 2} ${bounds.height + inset * 2}`,
    preserveAspectRatio: "xMidYMid meet",
  });
  svgElement(svg, "title", {}).textContent = `${title} · ${cards.size} 张卡片 · ${board.relations.length} 条关系`;
  const marker = `eb-preview-arrow-${crypto.randomUUID()}`;
  const arrowSize = clamp(Math.round(bounds.width * .015), 8, 28);
  const defs = svgElement(svg, "defs", {});
  const arrow = svgElement(defs, "marker", { id: marker, markerWidth: arrowSize, markerHeight: arrowSize,
    refX: 6, refY: 3.5, orient: "auto-start-reverse", markerUnits: "userSpaceOnUse", viewBox: "0 0 7 7" });
  svgElement(arrow, "path", { class: "eb-arrow", d: "M 0 0 L 7 3.5 L 0 7 Z" });
  for (const relation of board.relations) {
    const from = cards.get(relation.from), to = cards.get(relation.to);
    const a = cardCenter(from), b = cardCenter(to);
    const anchor = relation.anchor;
    const target = anchor ?? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    svgElement(svg, "path", { class: "eb-preview-rope", d: curveData(ropeCurve(from, to, target, anchor)),
      "marker-start": relation.direction === "both" ? `url(#${marker})` : "none",
      "marker-end": relation.direction !== "none" ? `url(#${marker})` : "none",
    });
  }
  for (const card of board.cards) {
    const { x, y, width, height } = card;
    const color = card.kind === "board" ? "board" : card.nature ?? "note";
    const group = svgElement(svg, "g", { class: "eb-preview-card", "data-nature": color, "data-topic": card.id === board.topicCardId });
    const name = boardTitle(card.path);
    svgElement(group, "title", {}).textContent = name;
    if (card.shape === "oval") svgElement(group, "ellipse", { cx: x + width / 2, cy: y + height / 2, rx: width / 2, ry: height / 2 });
    else svgElement(group, "rect", { x, y, width, height, rx: card.shape === "round" ? 12 : 3 });
    const fontSize = clamp(Math.floor(Math.min(width / 7.4, height / 4.4)), 14, 54);
    const max = Math.max(4, Math.floor((width - 16) / fontSize));
    const chars = [...name];
    const lines = chars.length <= max ? [name] : [chars.slice(0, max).join(""),
      chars.length <= max * 2 ? chars.slice(max).join("") : `${chars.slice(max, max * 2 - 1).join("")}…`];
    const center = cardCenter(card);
    const text = svgElement(group, "text", { "text-anchor": "middle",
      "dominant-baseline": "middle", "font-size": fontSize });
    for (const [index, line] of lines.entries()) {
      svgElement(text, "tspan", { x: center.x, y: center.y + (index - (lines.length - 1) / 2) * fontSize * 1.13 }).textContent = line;
    }
  }
}

function structuralGaps(board, vault) {
  const byId = new Map(board.cards.map((card) => [card.id, card]));
  const links = new Map(board.cards.map((card) => [card.id, new Set()]));
  for (const { a, b } of board.docks) { links.get(a).add(b); links.get(b).add(a); }
  for (const { from, to, attachments } of board.relations) {
    links.get(from).add(to);
    links.get(to).add(from);
    for (const id of attachments) { links.get(from).add(id); links.get(to).add(id); links.get(id).add(from); links.get(id).add(to); }
  }
  const natures = (card) => new Set([...links.get(card.id)].map((id) => byId.get(id)?.nature));
  const unexplained = board.relations.filter((relation) => !relation.reason.trim() || !markdownNote(vault, relation.path));
  const tested = new Set(board.cards.filter((card) => card.review?.stage === "test").map((card) => card.review.subject));
  return {
    materials: board.cards.filter((card) => card.nature === "data" && !natures(card).has("information")),
    claims: board.cards.filter((card) => card.nature === "knowledge" && ![...natures(card)].some((kind) => kind === "data" || kind === "information")),
    untested: board.cards.filter((card) => card.nature === "knowledge" && !tested.has(card.id)),
    unexplained,
  };
}

function trackPointer(event, onMove, onEnd) {
  const target = event.currentTarget;
  const pointerId = event.pointerId;
  const startX = event.clientX;
  const startY = event.clientY;
  let moved = false;
  target.setPointerCapture(pointerId);

  const move = (current) => {
    if (current.pointerId !== pointerId) return;
    const dx = current.clientX - startX;
    const dy = current.clientY - startY;
    if (!moved && Math.hypot(dx, dy) < 4) return;
    moved = true;
    onMove(dx, dy);
  };
  const end = (current) => {
    if (current.pointerId !== pointerId) return;
    target.removeEventListener("pointermove", move);
    target.removeEventListener("pointerup", end);
    target.removeEventListener("pointercancel", end);
    target.removeEventListener("lostpointercapture", end);
    if (target.hasPointerCapture(pointerId)) target.releasePointerCapture(pointerId);
    onEnd(moved && current.type === "pointerup");
  };
  target.addEventListener("pointermove", move);
  target.addEventListener("pointerup", end);
  target.addEventListener("pointercancel", end);
  target.addEventListener("lostpointercapture", end);
  return () => end({ pointerId, type: "pointercancel" });
}

function iconButton(parent, icon, label, action) {
  const button = parent.createEl("button", { cls: "eb-tool", attr: { type: "button", "aria-label": label } });
  setIcon(button, icon);
  setTooltip(button, label, { placement: "top" });
  if (action) button.addEventListener("click", action);
  return button;
}

function noteSections(source, cache) {
  const options = [];
  const add = (text, blockId) => {
    const markdown = text.trim().replace(/(?:^|\s)\^[\w-]+$/u, "").trimEnd();
    if (markdown) options.push({ markdown, blockId });
  };
  if (cache?.sections) {
    for (const section of cache.sections) {
      if (["yaml", "heading", "comment", "thematicBreak"].includes(section.type)) continue;
      const { start, end } = section.position;
      add(source.slice(start.offset, end.offset), section.id);
    }
    return options;
  }
  const body = source.slice(getFrontMatterInfo(source).contentStart);
  for (const text of body.split(/\r?\n[\t ]*\r?\n/u)) {
    add(text.replace(/^(?:#{1,6}[^\S\r\n].*\r?\n?)+/u, ""), text.match(/\s\^([\w-]+)\s*$/u)?.[1]);
  }
  return options;
}

function describeSection(sections, index) {
  const section = sections[index];
  const occurrence = sections.slice(0, index).filter((entry) => entry.markdown === section.markdown).length;
  return {
    kind: "paragraph",
    ...(section.blockId && { blockId: section.blockId }),
    excerpt: section.markdown,
    occurrence,
    before: sections[index - 1]?.markdown ?? null,
    after: sections[index + 1]?.markdown ?? null,
  };
}

function resolveSection(sections, display) {
  if (display.blockId) return sections.find((section) => section.blockId === display.blockId) ?? null;
  const betweenNeighbors = sections.filter((_, index) =>
    (sections[index - 1]?.markdown ?? null) === display.before &&
    (sections[index + 1]?.markdown ?? null) === display.after);
  const exactInContext = betweenNeighbors.find((section) => section.markdown === display.excerpt);
  if (exactInContext) return exactInContext;
  const matches = sections.filter((section) => section.markdown === display.excerpt);
  if (matches[display.occurrence]) return matches[display.occurrence];
  return betweenNeighbors.length === 1 ? betweenNeighbors[0] : null;
}

function noteImages(cache) {
  return (cache?.embeds ?? []).filter((embed) => {
    // A Markdown URL can end in a fragment or query string after the filename.
    return IMAGE_PATH.test(embed.link);
  });
}

function normalizeLines(source) {
  return source.replace(/\r\n?/gu, "\n");
}

function describeExcerpt(source, start, end) {
  const selection = source.slice(start, end);
  const excerpt = selection.trim();
  if (!excerpt) return null;
  start += selection.length - selection.trimStart().length;
  end = start + excerpt.length;
  return {
    kind: "excerpt", excerpt,
    prefix: source.slice(Math.max(0, start - 48), start),
    suffix: source.slice(end, end + 48),
  };
}

function resolveExcerpt(source, part) {
  const text = normalizeLines(source);
  if (text.includes(part.excerpt)) return part.excerpt;
  const { prefix, suffix } = part;
  const before = prefix ? text.indexOf(prefix) : 0;
  if (before < 0 || (prefix && before !== text.lastIndexOf(prefix))) return part.excerpt;
  const start = before + (prefix?.length ?? 0);
  const end = suffix ? text.indexOf(suffix, start) : text.length;
  if (end < start || (suffix && end !== text.lastIndexOf(suffix)) || end - start > Math.max(240, part.excerpt.length * 3)) {
    return part.excerpt;
  }
  return text.slice(start, end).trim() || part.excerpt;
}

class DisplayComposer {
  constructor(parent, display, source, cache, isRelation) {
    const composition = compositionFor(display);
    this.parts = composition.parts.map((part) => ({ ...part }));
    this.root = parent.createEl("fieldset", { cls: "eb-display" });
    this.root.createEl("legend", { text: isRelation ? "绳上显示内容" : "卡片显示内容" });
    if (!isRelation) {
      const field = this.root.createEl("label", { cls: "eb-field" });
      field.createSpan({ text: "展示方式" });
      this.mode = field.createEl("select", { cls: "dropdown" });
      this.mode.createEl("option", { value: "selection", text: "自选内容" });
      this.mode.createEl("option", { value: "document", text: "整篇 Markdown 正文" });
      this.mode.value = composition.mode ?? "selection";
    }
    const titleField = this.root.createEl("label", { cls: "eb-attachment-option" });
    this.showTitle = titleField.createEl("input", { type: "checkbox" });
    this.showTitle.checked = composition.showTitle;
    titleField.createSpan({ text: "显示标题" });
    const custom = this.root.createDiv({ cls: "eb-composition-custom" });
    this.list = custom.createDiv({ cls: "eb-composition-parts" });
    const actions = custom.createDiv({ cls: "eb-composition-actions" });
    const select = actions.createEl("button", { text: "从笔记选择", attr: { type: "button", "aria-expanded": "false" } });
    select.addEventListener("click", () => {
      this.picker.hidden = !this.picker.hidden;
      select.setAttribute("aria-expanded", String(!this.picker.hidden));
      if (!this.picker.hidden) this.original.focus();
    });
    actions.createEl("button", { text: "添加自定义描述", attr: { type: "button" } }).addEventListener("click", () => {
      this.parts.push({ kind: "description", markdown: "" });
      this.renderParts();
      this.list.lastElementChild.querySelector("textarea").focus();
    });
    this.picker = custom.createDiv({ cls: "eb-composition-picker" });
    this.picker.hidden = true;
    this.buildPicker(source, cache);
    this.renderParts();
    const update = () => { custom.hidden = this.mode?.value === "document"; };
    this.mode?.addEventListener("change", update);
    update();
  }

  buildPicker(source, cache) {
    const field = this.picker.createEl("label", { cls: "eb-field" });
    field.createSpan({ text: "笔记原文" });
    this.original = field.createEl("textarea", { attr: { readonly: true, rows: 6 } });
    this.original.value = normalizeLines(source);
    this.original.setSelectionRange(0, 0);
    const excerpt = this.picker.createEl("button", { text: "加入选中文字", attr: { type: "button" } });
    excerpt.disabled = true;
    const update = () => { excerpt.disabled = !this.original.value.slice(this.original.selectionStart, this.original.selectionEnd).trim(); };
    for (const event of ["select", "keyup", "pointerup"]) this.original.addEventListener(event, update);
    excerpt.addEventListener("click", () => {
      const part = describeExcerpt(this.original.value, this.original.selectionStart, this.original.selectionEnd);
      if (part) this.addPart(part);
    });
    this.original.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || !event.ctrlKey || event.isComposing || excerpt.disabled) return;
      event.preventDefault();
      event.stopPropagation();
      excerpt.click();
      excerpt.focus();
    });
    const sections = noteSections(source, cache);
    const images = noteImages(cache);
    this.addChoice("选择一段原文", "加入段落", sections.map((section) => this.shortText(section.markdown)),
      (index) => describeSection(sections, index));
    this.addChoice("选择笔记图片", "加入图片", images.map((image) => image.link),
      (index) => ({ kind: "image", link: images[index].link }));
  }

  addChoice(label, action, options, describe) {
    const row = this.picker.createDiv({ cls: "eb-picker-choice" });
    const select = row.createEl("select", { cls: "dropdown", attr: { "aria-label": label } });
    select.createEl("option", { value: "", text: options.length ? label : `${label}（无可选内容）` });
    options.forEach((text, index) => select.createEl("option", { value: String(index), text }));
    select.disabled = !options.length;
    const button = row.createEl("button", { text: action, attr: { type: "button" } });
    button.disabled = true;
    select.addEventListener("change", () => { button.disabled = select.value === ""; });
    button.addEventListener("click", () => {
      if (select.value !== "") this.addPart(describe(Number(select.value)));
    });
  }

  addPart(part) {
    this.parts.push(part);
    this.renderParts();
  }

  shortText(text) { return text.replace(/\s+/gu, " ").slice(0, 96); }

  renderParts() {
    this.list.empty();
    this.parts.forEach((part, index) => {
      const row = this.list.createDiv({ cls: "eb-part-row" });
      const label = part.kind === "description" ? "自定义描述" : part.kind === "image" ? "图片" : "原文";
      const caption = row.createDiv({ cls: "eb-part-caption", text: label });
      const controls = caption.createSpan({ cls: "eb-part-controls" });
      for (const [delta, icon, name] of [[-1, "arrow-up", "上移"], [1, "arrow-down", "下移"]]) {
        const target = index + delta;
        const button = iconButton(controls, icon, `${name}第 ${index + 1} 项`, () => {
          [this.parts[target], this.parts[index]] = [this.parts[index], this.parts[target]];
          this.renderParts();
          this.list.children[target].querySelectorAll("button:not(:disabled)")[0]?.focus();
        });
        button.disabled = target < 0 || target >= this.parts.length;
      }
      iconButton(controls, "x", `移除第 ${index + 1} 项`, () => {
        this.parts.splice(index, 1);
        this.renderParts();
        (this.list.children[Math.min(index, this.parts.length - 1)]?.querySelector("button:not(:disabled)") ?? this.showTitle).focus();
      });
      if (part.kind === "description") {
        const input = row.createEl("textarea", { attr: { rows: 2, "aria-label": `第 ${index + 1} 项自定义描述`, placeholder: "支持 Markdown" } });
        input.value = part.markdown;
        input.addEventListener("input", () => { part.markdown = input.value; });
      } else {
        row.createDiv({ cls: "eb-part-summary", text: this.shortText(part.link ?? part.excerpt) });
      }
    });
  }

  value() {
    const parts = this.parts.filter((part) => part.kind !== "description" || part.markdown.trim());
    if (this.mode?.value === "document") return { kind: "composition", mode: "document", showTitle: this.showTitle.checked, parts };
    if (!this.showTitle.checked && !parts.length) throw new Error("请先加入至少一项内容，或勾选显示标题。");
    return { kind: "composition", showTitle: this.showTitle.checked, parts };
  }
}

class NameModal extends Modal {
  constructor(app, title, label, submit, options = {}) {
    super(app);
    this.title = title;
    this.label = label;
    this.submit = submit;
    this.options = options;
  }

  onOpen() {
    this.setTitle(this.title);
    const form = this.contentEl.createEl("form", { cls: "eb-form" });
    if (this.options.hint) form.createDiv({ cls: "eb-field-hint", text: this.options.hint });
    const input = form.createEl("input", { type: "text", placeholder: this.label,
      attr: { "aria-label": this.label, required: "", maxlength: this.options.submitLabel ? "500" : "120" } });
    const error = form.createDiv({ cls: "eb-error", attr: { role: "alert" } });
    const actions = form.createDiv({ cls: "modal-button-container" });
    actions.createEl("button", { text: "取消", attr: { type: "button" } }).addEventListener("click", () => this.close());
    const save = actions.createEl("button", { text: this.options.submitLabel ?? "创建", attr: { type: "submit" }, cls: "mod-cta" });
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (save.disabled) return;
      save.disabled = true;
      error.textContent = "";
      try {
        const name = input.value.trim();
        if (!name) throw new Error(this.options.emptyMessage ?? "请输入名称。");
        const itemId = await this.submit(name);
        this.close();
        const view = this.app.workspace.activeLeaf?.view;
        if (view instanceof BoardView) view.focusBoard(itemId);
      } catch (cause) {
        error.textContent = cause.message;
        save.disabled = false;
      }
    });
    input.focus();
  }

  onClose() {
    this.contentEl.empty();
  }
}

class NotePicker extends FuzzySuggestModal {
  constructor(app, select) {
    super(app);
    this.selectNote = select;
    this.setPlaceholder("按文件名或路径查找 Markdown 笔记");
  }

  getItems() { return this.app.vault.getMarkdownFiles(); }
  getItemText(file) { return file.path; }
  onChooseItem(file) { this.selectNote(file); }
}

class BoardPicker extends FuzzySuggestModal {
  constructor(app, items, placeholder, choose) {
    super(app);
    this.items = items;
    this.choose = choose;
    this.setPlaceholder(placeholder);
  }
  getItems() { return this.items; }
  getItemText(item) { return item?.path ?? "＋ 新建子板"; }
  onChooseItem(item) { this.choose(item); }
}

class ItemDetails {
  constructor(app, contentEl, item, apply, options) {
    this.app = app;
    this.contentEl = contentEl;
    this.item = item;
    this.apply = apply;
    this.options = options;
  }

  async open() {
    const { cardOptions, focusTags } = this.options;
    const isRelation = !!cardOptions;
    const item = this.item;
    const file = markdownNote(this.app.vault, item.path);
    const content = this.contentEl.createDiv({ cls: "eb-details-content" });
    const loading = content.createDiv({ text: "正在读取笔记…" });
    let source;
    try {
      source = file ? await this.app.vault.cachedRead(file) : "";
    } catch (cause) {
      loading.textContent = `无法读取笔记。${cause.message}`;
      return;
    }
    if (!content.isConnected) return;
    loading.remove();
    const cache = file && this.app.metadataCache.getFileCache(file);
    const metadata = content.createEl("dl", { cls: "eb-metadata" });
    metadata.createEl("dt", { text: "笔记路径" });
    metadata.createEl("dd", { text: item.path });
    metadata.createEl("dt", { text: "创建时间" });
    metadata.createEl("dd", { text: new Date(item.createdAt).toLocaleString("zh-CN", { hour12: false }) });

    const form = content.createEl("form", { cls: "eb-form" });
    let nature, direction, position, shape;
    if (isRelation) {
      form.createDiv({ cls: "eb-field-hint", text: "这条理由依赖哪些条件？什么发现会改变你的判断？" });
      direction = this.selectField(form, "方向", DIRECTIONS, item.direction);
      position = this.selectField(form, "显示位置", LABEL_POSITIONS, item.position);
    } else {
      const natureChoices = Object.fromEntries(Object.entries(NATURES).map(([key, entry]) => [key, entry.label]));
      nature = this.selectField(form, "性质", { "": "未指定", ...natureChoices }, item.nature ?? "");
      const hint = nature.parentElement.createSpan({ cls: "eb-field-hint" });
      const updatePrompt = () => { hint.textContent = NATURES[nature.value]?.prompt ?? "这张卡在你的思考中起什么作用？"; };
      nature.addEventListener("change", updatePrompt);
      updatePrompt();
      shape = this.selectField(form, "形状", SHAPES, item.shape);
    }
    const composer = item.kind === "board" ? null : new DisplayComposer(form, item.display, source, cache, isRelation);
    const attachmentInputs = new Map();
    let tags;
    if (isRelation) {
      const field = form.createEl("fieldset", { cls: "eb-attachments-field" });
      field.createEl("legend", { text: "关联材料" });
      if (!cardOptions.length) field.createSpan({ cls: "eb-field-hint", text: "有其他卡片时，可以把它们挂到这条关系绳上。" });
      for (const { id, label } of cardOptions) {
        const row = field.createEl("label", { cls: "eb-attachment-option" });
        const input = row.createEl("input", { type: "checkbox" });
        input.checked = item.attachments.includes(id);
        row.createSpan({ text: label });
        attachmentInputs.set(id, input);
      }
    } else {
      const tagField = form.createEl("label", { cls: "eb-field" });
      tagField.createSpan({ text: "卡片标签" });
      tags = tagField.createEl("input", { type: "text", placeholder: "用逗号分隔标签" });
      tags.value = item.tags.join("，");
    }

    const error = form.createDiv({ cls: "eb-error", attr: { role: "alert" } });
    const actions = form.createDiv({ cls: "modal-button-container" });
    actions.createEl("button", { attr: { type: "button" }, text: "取消" }).addEventListener("click", () => this.close());
    const save = actions.createEl("button", { attr: { type: "submit" }, cls: "mod-cta", text: "保存" });
    form.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" || !event.ctrlKey || event.isComposing) return;
      event.preventDefault();
      event.stopPropagation();
      form.requestSubmit(save);
    });
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (save.disabled) return;
      save.disabled = true;
      error.textContent = "";
      try {
        const display = composer?.value() ?? item.display;
        const changes = isRelation ? {
          direction: direction.value,
          position: position.value,
          attachments: [...attachmentInputs].filter(([, input]) => input.checked).map(([id]) => id),
        } : {
          nature: nature.value || null,
          shape: shape.value,
          tags: [...new Set(tags.value.split(/[,，、\n]/u).map((tag) => tag.trim()).filter(Boolean))],
        };
        await this.apply({ ...changes, display });
        this.close();
      } catch (cause) {
        error.textContent = cause.message;
        save.disabled = false;
      }
    });
    (focusTags ? tags : nature ?? direction)?.focus();
  }

  selectField(form, label, choices, value) {
    const field = form.createEl("label", { cls: "eb-field" });
    field.createSpan({ text: label });
    const select = field.createEl("select", { cls: "dropdown" });
    if (Object.hasOwn(choices, "")) select.createEl("option", { value: "", text: choices[""] });
    for (const [key, text] of Object.entries(choices)) {
      if (key) select.createEl("option", { value: key, text });
    }
    select.value = value;
    return select;
  }

  close() { this.options.close(); }
}

class BoardView extends EditableFileView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.widgets = new Map();
    this.ropes = new Map();
    this.camera = { x: 0, y: 0, zoom: 1 };
    this.reloadTicket = 0;
    this.tagQuery = "";
    this.moveMode = false;
    this.navigation = [];
    this.parents = [];
    this.cardFits = new Set();
    this.sceneAnimations = new Set();
  }

  getViewType() { return VIEW_TYPE; }
  getIcon() { return "layout-dashboard"; }
  canAcceptExtension(extension) { return extension === EXTENSION; }

  async onOpen() {
    this.contentEl.addClass("eb-view");
    this.root = this.contentEl.createDiv({ cls: "eb-board", attr: { tabindex: "0", "aria-label": "证据板" } });
    this.stage = this.root.createDiv({ cls: "eb-stage" });
    this.world = this.stage.createDiv({ cls: "eb-world" });
    this.buildRopeLayer();
    this.sceneGhosts = this.stage.createDiv({ cls: "eb-scene-ghosts", attr: { "aria-hidden": "true", inert: "" } });
    this.buildBoardPanels();
    this.relationPrompt = this.stage.createDiv({ cls: "eb-relation-prompt", attr: { role: "status" } });
    this.relationPrompt.hidden = true;
    this.hint = this.stage.createDiv({ cls: "eb-starter", text: "按下空格开始你现在要思考的主题" });
    this.hint.hidden = true;
    this.noMatches = this.stage.createDiv({ cls: "eb-starter", text: "没有符合标签的卡片", attr: { role: "status" } });
    this.noMatches.hidden = true;
    this.error = this.stage.createDiv({ cls: "eb-load-error", attr: { role: "status" } });
    this.error.hidden = true;
    this.buildToolbar();

    const win = this.root.ownerDocument.defaultView;
    this.registerDomEvent(win, "keydown", (event) => this.onKeyDown(event), true);
    this.registerDomEvent(win, "keyup", (event) => this.onKeyUp(event), true);
    this.registerDomEvent(win, "blur", () => this.finishKeyboardMotion());
    this.registerEvent(this.app.workspace.on("active-leaf-change", (leaf) => {
      if (leaf !== this.leaf) this.finishKeyboardMotion();
    }));
    this.stage.addEventListener("pointerdown", (event) => this.pan(event));
    this.stage.addEventListener("wheel", (event) => this.zoom(event), { passive: false });
    const observer = new ResizeObserver(() => this.resizeViewport());
    observer.observe(this.root);
    this.register(() => observer.disconnect());

    this.registerEvent(this.app.vault.on("modify", (file) => {
      if (file === this.boardFile) void this.reload(file);
      else if (file.extension === EXTENSION) this.refreshNote(file.path);
    }));
    this.registerEvent(this.app.vault.on("delete", (file) => this.refreshNote(file.path)));
    this.registerEvent(this.app.vault.on("create", (file) => this.refreshNote(file.path)));
    this.registerEvent(this.app.metadataCache.on("changed", (file, source, cache) =>
      this.refreshNote(file.path, { source, cache })));
  }

  async onLoadFile(file) {
    this.boardFile = file;
    await this.reload(file);
    if (file === this.boardFile && this.board) {
      this.fitBoard();
      if (motionAllowed(this.world)) this.world.animate([{ opacity: .25 }, { opacity: 1 }], { duration: 160 });
      void this.updateParents(file);
    }
  }

  async onUnloadFile(file) {
    if (this.boardFile !== file) return;
    this.finishKeyboardMotion();
    this.clearSceneAnimations();
    this.reloadTicket++;
    this.boardFile = null;
    this.board = null;
    this.selectedId = null;
    this.focusId = null;
    this.wholeCamera = null;
    this.parents = [];
    this.closeInline(false);
    this.closeSide(false);
    this.relationMode = null;
    this.moveMode = false;
    this.tagQuery = "";
    this.filterInput.value = "";
    this.filterInput.hidden = true;
    this.filterButton.setAttribute("aria-expanded", "false");
    this.render();
  }

  async onClose() {
    this.finishKeyboardMotion();
    this.clearSceneAnimations();
    this.sideMotion?.cancel();
    this.reloadTicket++;
    this.boardFile = null;
    if (this.cardFitFrame != null) this.root.ownerDocument.defaultView.cancelAnimationFrame(this.cardFitFrame);
    this.cardFitFrame = null;
    this.cardFits.clear();
    for (const id of this.widgets.keys()) this.removeWidget(id);
    for (const id of this.ropes.keys()) this.removeWidget(id, this.ropes);
  }

  async reload(file) {
    const ticket = ++this.reloadTicket;
    let board;
    let error = "";
    try {
      board = readBoard(await this.app.vault.cachedRead(file));
    } catch (cause) {
      error = `无法打开证据板。${cause.message}`;
    }
    if (this.boardFile !== file || this.reloadTicket !== ticket) return;
    this.board = board ?? null;
    this.error.textContent = error;
    this.error.hidden = !error;
    this.render();
  }

  async change(file, edit) {
    await this.plugin.changeBoard(file, edit);
    if (this.boardFile === file) await this.reload(file);
  }

  report(cause) { new Notice(cause.message || String(cause)); }

  buildBoardPanels() {
    const nav = this.root.createDiv({ cls: "eb-board-nav" });
    this.parentButton = nav.createEl("button", { text: "返回父板", attr: { type: "button" } });
    this.parentButton.addEventListener("click", () => this.returnParent());
    this.parentButton.hidden = true;
    this.sceneNav = nav.createDiv({ cls: "eb-scene-nav" });
    this.sceneButton = this.sceneNav.createEl("button", { cls: "eb-scene-back", attr: { type: "button", "aria-keyshortcuts": "Escape F" } });
    setIcon(this.sceneButton.createSpan(), "arrow-left");
    this.sceneButton.createSpan({ text: "回到全板" });
    this.sceneButton.addEventListener("click", () => this.toggleFocus());
    this.sceneCurrent = this.sceneNav.createDiv({ cls: "eb-scene-current", attr: { role: "status" } });
    this.sceneNav.hidden = true;
    this.sceneHint = nav.createEl("button", { cls: "eb-review-hint", attr: { type: "button" } });
    this.sceneHint.addEventListener("click", () => this.openCheck());
    this.sceneHint.hidden = true;
    this.side = this.root.createEl("aside", { cls: "eb-side eb-details", attr: { "aria-label": "证据板侧栏" } });
    this.side.hidden = true;
    this.inline = this.root.createDiv({ cls: "eb-inline-prompt" });
    this.inline.hidden = true;
    this.guides = this.stage.createDiv({ cls: "eb-snap-guides", attr: { "aria-hidden": "true" } });
    this.guideX = this.guides.createDiv({ cls: "eb-snap-x" });
    this.guideY = this.guides.createDiv({ cls: "eb-snap-y" });
    this.guides.hidden = true;
  }

  openSide(title) {
    this.finishKeyboardMotion();
    const opening = this.side.hidden || this.side.inert;
    this.sideMotion?.cancel();
    this.sideMotion = null;
    this.side.inert = false;
    this.side.empty();
    this.side.hidden = false;
    const header = this.side.createDiv({ cls: "eb-side-header" });
    header.createEl("h2", { text: title });
    iconButton(header, "x", "关闭侧栏", () => this.closeSide());
    const content = this.side.createDiv({ cls: "eb-side-content" });
    if (motionAllowed(this.side)) {
      this.sideMotion = opening ? this.side.animate([{ transform: "translateX(22px)", opacity: .35 },
        { transform: "translateX(0)", opacity: 1 }], { duration: 180, easing: SCENE_EASING }) :
        content.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 140 });
    }
    return content;
  }

  closeSide(restore = true) {
    this.sideMotion?.cancel();
    this.sideMotion = null;
    this.side.inert = true;
    if (restore) this.focusBoard();
    const hide = () => { this.side.hidden = true; this.side.empty(); this.sideMotion = null; };
    if (restore && !this.side.hidden && motionAllowed(this.side)) {
      const motion = this.side.animate([{ transform: "translateX(0)", opacity: 1 },
        { transform: "translateX(16px)", opacity: 0 }], { duration: 135, easing: "ease-out" });
      this.sideMotion = motion;
      motion.onfinish = () => { if (this.sideMotion === motion) hide(); };
    } else hide();
  }

  startInline({ title, placeholder, submitLabel, submit, at = [], maxLength = 120 }) {
    this.finishKeyboardMotion();
    this.closeInline(false);
    this.inline.hidden = false;
    this.inlineAt = at;
    const form = this.inline.createEl("form", { cls: "eb-form" });
    const field = form.createEl("label", { cls: "eb-field" });
    field.createSpan({ text: title });
    const input = field.createEl("input", { type: "text", placeholder, attr: { required: true, maxlength: maxLength } });
    const error = form.createDiv({ cls: "eb-error", attr: { role: "alert" } });
    const actions = form.createDiv({ cls: "eb-inline-actions" });
    actions.createEl("button", { text: "取消", attr: { type: "button" } }).addEventListener("click", () => this.closeInline());
    const action = actions.createEl("button", { text: submitLabel, cls: "mod-cta", attr: { type: "submit" } });
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (action.disabled) return;
      const value = input.value.trim();
      if (!value) { error.textContent = "请先写一句话。"; return; }
      action.disabled = true;
      error.textContent = "";
      try {
        const id = await submit(value);
        if (!form.isConnected) return;
        this.closeInline(false);
        this.focusBoard(id);
      } catch (cause) {
        error.textContent = cause.message;
        action.disabled = false;
      }
    });
    this.positionInline();
    if (motionAllowed(this.inline)) this.inline.animate([{ translate: "0 5px", opacity: .3 },
      { translate: "0 0", opacity: 1 }], { duration: 155, easing: SCENE_EASING });
    input.focus();
  }

  closeInline(restore = true) {
    this.inline.hidden = true;
    this.inline.empty();
    this.inlineAt = [];
    if (restore) this.focusBoard();
  }

  positionInline() {
    if (!this.inline || this.inline.hidden) return;
    const bounds = this.root.getBoundingClientRect();
    const cards = this.inlineAt.map((id) => (this.widgets.get(id) ?? this.ropes.get(id))?.element.getBoundingClientRect()).filter(Boolean);
    const x = cards.length ? cards.reduce((sum, card) => sum + (card.left + card.right) / 2, 0) / cards.length - bounds.left : bounds.width / 2;
    const y = cards.length ? cards.reduce((sum, card) => sum + (card.top + card.bottom) / 2, 0) / cards.length - bounds.top + 34 : bounds.height / 2 + 33;
    const half = this.inline.offsetWidth / 2;
    this.inline.style.left = `${clamp(x, half + 8, Math.max(half + 8, bounds.width - half - 8))}px`;
    this.inline.style.top = `${clamp(y, 42, Math.max(42, bounds.height - this.inline.offsetHeight - 54))}px`;
  }

  pickChild() {
    const parent = this.boardFile;
    if (!parent) return;
    void this.plugin.boardIndex().then((index) => {
      if (parent !== this.boardFile) return;
      const items = this.plugin.boardFiles().filter((file) => index.has(file.path) && !containsBoard(index, file.path, parent.path));
      new BoardPicker(this.app, [{ create: true }, ...items], "选择已有证据板，或新建子板", (file) => {
        if (file.create) { this.promptChild(parent); return; }
        void this.linkChild(parent, file).catch((cause) => this.report(cause));
      }).open();
    }).catch((cause) => this.report(cause));
  }

  promptChild(parent) {
    let child;
    this.startInline({ title: "这个主题里，哪个问题值得单独展开？", placeholder: "子板名称", submitLabel: "创建子板",
      at: this.selectedId ? [this.selectedId] : [], submit: async (name) => {
        if (child?.name !== name) child = { name, file: await this.plugin.createFile(this.plugin.folders.boards,
          filenameFor(name), EXTENSION, serializeBoard(newBoard())) };
        return this.linkChild(parent, child.file);
      } });
  }

  linkChild(parent, child) {
    const work = this.plugin.treeWrites.then(async () => {
      const index = await this.plugin.boardIndex();
      if (!index.has(child.path) || containsBoard(index, child.path, parent.path)) throw new Error("这条嵌套会形成循环，或子板已无法打开。");
      return this.addNote(parent, child, { kind: "board" });
    });
    this.plugin.treeWrites = work.catch(() => {});
    return work;
  }

  async renderChildCard(card, widget, ticket) {
    const { vault } = this.app;
    const file = boardFileAt(vault, card.path);
    const title = file?.basename ?? boardTitle(card.path);
    widget.title.textContent = title;
    widget.element.setAttribute("aria-label", `子板 ${title}`);
    widget.body.empty();
    widget.body.hidden = false;
    widget.body.classList.add("eb-child-body");
    widget.element.classList.toggle("eb-missing", !file);
    widget.nature.hidden = false;
    widget.nature.textContent = file ? "子板" : "找不到子板文件";
    if (!file) { widget.body.hidden = true; return; }
    try {
      const child = readBoard(await vault.cachedRead(file));
      if (ticket !== widget.ticket) return;
      widget.nature.textContent = `子板 · ${child.cards.length} 张卡片`;
      if (child.cards.length) drawBoardPreview(widget.body, child, title);
      else widget.body.createDiv({ cls: "eb-preview-empty", text: "子板是空白的" });
    } catch {
      if (ticket === widget.ticket) { widget.nature.textContent = "子板暂时无法读取"; widget.body.hidden = true; }
    }
  }

  async enterChild(card) {
    const parent = this.boardFile;
    const child = boardFileAt(this.app.vault, card.path);
    if (!parent || !child) throw new Error("找不到子板文件。");
    this.navigation.push({ parent, child });
    try { await this.leaf.openFile(child, { active: true }); }
    catch (cause) { this.navigation.pop(); throw cause; }
    this.focusBoard();
  }

  async updateParents(file) {
    try {
      const index = await this.plugin.boardIndex();
      if (this.boardFile !== file) return;
      this.parents = [...index].filter(([, board]) => board.cards.some((card) => card.kind === "board" && card.path === file.path))
        .map(([path]) => boardFileAt(this.app.vault, path)).filter(Boolean);
      this.refreshEnvironment();
    } catch (cause) { this.report(cause); }
  }

  returnParent() {
    const history = this.navigation.findLastIndex((entry) => entry.child === this.boardFile && this.parents.includes(entry.parent));
    const go = (file) => {
      void this.leaf.openFile(file, { active: true }).then(() => this.focusBoard()).catch((cause) => this.report(cause));
    };
    if (history >= 0) { const [{ parent }] = this.navigation.splice(history); go(parent); }
    else if (this.parents.length === 1) go(this.parents[0]);
    else if (this.parents.length) new BoardPicker(this.app, this.parents, "选择要返回的父板", go).open();
  }

  toggleFocus() {
    this.finishKeyboardMotion();
    if (this.focusId) {
      const id = this.focusId;
      const before = this.captureScene();
      this.exitFocus();
      this.render();
      const widget = this.select(id);
      (widget?.element ?? this.root).focus({ preventScroll: true });
      this.animateScene(before);
      return;
    }
    const id = this.selectedId ?? this.board?.topicCardId ?? this.board?.cards[0]?.id;
    if (!id) return;
    this.wholeCamera = { ...this.camera };
    this.filterWasOpen = !this.filterInput.hidden;
    this.filterInput.hidden = true;
    this.filterButton.setAttribute("aria-expanded", "false");
    this.moveMode = false;
    this.relationMode = null;
    this.centerScene(id);
  }

  exitFocus() {
    if (!this.focusId) return;
    this.focusId = null;
    this.scene = null;
    this.camera = this.wholeCamera ?? this.camera;
    this.wholeCamera = null;
    this.filterInput.hidden = !this.filterWasOpen;
    this.filterButton.setAttribute("aria-expanded", String(this.filterWasOpen));
    this.applyCamera();
  }

  centerScene(id) {
    if (id === this.focusId) { this.focusBoard(id); return; }
    const before = this.captureScene();
    this.focusId = id;
    this.selectedId = id;
    this.render();
    this.fitBoard();
    this.focusBoard(id);
    this.animateScene(before);
  }

  clearSceneAnimations() {
    for (const animation of this.sceneAnimations) animation.cancel();
    this.sceneAnimations.clear();
    this.sceneGhosts?.empty();
  }

  captureScene() {
    const stage = this.stage;
    let before = null;
    if (stage.clientWidth && stage.clientHeight && motionAllowed(stage)) {
      const viewport = stage.getBoundingClientRect();
      const view = stage.ownerDocument.defaultView;
      const items = new Map();
      for (const [id, widget] of [...this.widgets, ...this.ropes]) {
        const { element, line, connector } = widget;
        const rect = element.getBoundingClientRect();
        const visible = rect.right > viewport.left && rect.left < viewport.right &&
          rect.bottom > viewport.top && rect.top < viewport.bottom;
        const readPath = (path) => view.getComputedStyle(path).getPropertyValue("d").match(/^path\("(.*)"\)$/)?.[1] ??
          path.getAttribute("d");
        items.set(id, { element, rect, visible, width: element.offsetWidth, height: element.offsetHeight,
          stroke: line && readPath(line), connector: connector && readPath(connector) });
      }
      before = { camera: { ...this.camera }, viewport, items };
    }
    this.clearSceneAnimations();
    return before;
  }

  animateScene(before) {
    if (!before) return;
    const camera = this.camera;
    const duration = 285;
    const play = (element, frames, time = duration, cleanup) => {
      const animation = element.animate(frames, { duration: time, easing: SCENE_EASING, fill: "backwards" });
      this.sceneAnimations.add(animation);
      animation.onfinish = () => { this.sceneAnimations.delete(animation); cleanup?.(); };
    };
    for (const [id, widget] of [...this.widgets, ...this.ropes]) {
      const { element, line, hit, connector, lines } = widget;
      const old = before.items.get(id);
      const next = element.getBoundingClientRect();
      const { viewport } = before;
      const onScreen = next.right > viewport.left && next.left < viewport.right &&
        next.bottom > viewport.top && next.top < viewport.bottom;
      if (!old) {
        if (onScreen) play(element, [{ opacity: 0, scale: .95 }, { opacity: 1, scale: 1 }]);
        if (lines) play(lines, [{ opacity: 0 }, { opacity: 1 }]);
        continue;
      }
      if ((onScreen || old.visible) && next.width && next.height) {
        const x = ((old.rect.left + old.rect.right) - (next.left + next.right)) / 2 / camera.zoom;
        const y = ((old.rect.top + old.rect.bottom) - (next.top + next.bottom)) / 2 / camera.zoom;
        const scale = line ? "1" : `${old.rect.width / next.width} ${old.rect.height / next.height}`;
        play(element, [{ translate: `${x}px ${y}px`, scale }, { translate: "0 0", scale: "1" }]);
      }
      for (const [path, source] of [[line, old.stroke], [hit, old.stroke], [connector, old.connector]]) {
        const target = path?.getAttribute("d");
        if (source && target) play(path, [{ d: scenePath(source, before.camera, camera) }, { d: `path("${target}")` }]);
        else if (target) play(path, [{ opacity: 0 }, { opacity: 1 }]);
      }
    }
    for (const [id, old] of before.items) {
      if (!old.visible || !old.width || !old.height || this.widgets.has(id) || this.ropes.has(id)) continue;
      const { rect, element } = old;
      const ghost = this.sceneGhosts.createDiv({ cls: "eb-scene-ghost" });
      const clone = element.cloneNode(true);
      Object.assign(ghost.style, { left: `${rect.left - before.viewport.left}px`, top: `${rect.top - before.viewport.top}px`,
        transform: `scale(${rect.width / old.width}, ${rect.height / old.height})` });
      Object.assign(clone.style, { left: "0", top: "0", width: `${old.width}px`, height: `${old.height}px`, transform: "none" });
      ghost.appendChild(clone);
      play(ghost, [{ opacity: .9 }, { opacity: 0 }], 140, () => ghost.remove());
    }
    for (const element of [this.focusLinks, this.sceneCurrent]) {
      if (this.scene) play(element, [{ opacity: 0 }, { opacity: 1 }], 220);
    }
  }

  refreshEnvironment() {
    this.parentButton.hidden = !this.parents?.length;
    this.sceneNav.hidden = !this.focusId;
    if (this.focusId) {
      const item = this.board.cards.find(({ id }) => id === this.focusId) ??
        this.board.relations.find(({ id }) => id === this.focusId);
      const label = item?.reason ?? (item && boardTitle(item.path)) ?? "";
      if (this.sceneCurrent.textContent !== label) {
        this.sceneCurrent.textContent = label;
        this.sceneCurrent.setAttribute("title", label);
      }
    }
    this.focusButton?.setAttribute("aria-pressed", String(!!this.focusId));
    const gaps = this.board && structuralGaps(this.board, this.app.vault);
    let message = "";
    if (gaps?.unexplained.length) message = `${gaps.unexplained.length} 条关系的论证待查`;
    else if (gaps?.claims.length) message = `${gaps.claims.length} 张观点卡未关联资料或认知`;
    else if (gaps?.materials.length) message = `${gaps.materials.length} 张资料卡未关联认知`;
    this.sceneHint.textContent = message;
    this.sceneHint.hidden = !message || !!this.scene;
  }

  openCheck() {
    const board = this.board;
    if (!board) return;
    const selected = this.selectedItem();
    const content = this.openSide("结构检查");
    const stages = content.createDiv({ cls: "eb-stage-actions" });
    for (const [stage, definition] of Object.entries(REVIEW_STAGES)) {
      stages.createEl("button", { text: definition.title, attr: { type: "button" } })
        .addEventListener("click", () => this.openReview(stage, selected));
    }
    const gaps = structuralGaps(board, this.app.vault);
    const groups = [
      ["未关联认知的资料", gaps.materials, "写下我的理解", (item) => this.reflectOn(item)],
      ["未关联资料或认知的观点", gaps.claims, "检验观点", (item) => this.openReview("test", item)],
      ["尚无板上检验记录的观点", gaps.untested, "检验观点", (item) => this.openReview("test", item)],
      ["论证待查的关系", gaps.unexplained, "回到关系", (item) => { this.closeSide(false); this.exitFocus(); this.render(); this.focusBoard(item.id); }],
    ];
    for (const [heading, entries, action, next] of groups) {
      content.createEl("h3", { text: `${heading}（${entries.length}）` });
      for (const item of entries) {
        const row = content.createDiv({ cls: "eb-review-row" });
        row.createSpan({ text: item.reason || boardTitle(item.path) });
        row.createEl("button", { text: action, attr: { type: "button" } }).addEventListener("click", () => next(item));
      }
    }
    stages.querySelector("button")?.focus();
  }

  reflectOn(card) {
    const file = this.boardFile;
    if (!file) return;
    this.closeSide(false);
    let draft;
    this.startInline({ title: "如果不用原文的措辞，我会怎样解释这份材料？", placeholder: "先写下一句自己的理解",
      submitLabel: "创建认知卡", at: [card.id], submit: async (understanding) => {
        const name = filenameFor(`理解 · ${boardTitle(card.path).slice(0, 76)}`);
        const target = markdownNote(this.app.vault, card.path);
        const sourcePath = [this.plugin.folders.notes, `${name}.md`].filter(Boolean).join("/");
        const link = target ? `\n\n资料 ${this.app.fileManager.generateMarkdownLink(target, sourcePath)}` : "";
        if (draft?.text !== understanding) draft = { text: understanding, file: await this.plugin.createFile(this.plugin.folders.notes,
          name, "md", `${noteHeading(`对 ${boardTitle(card.path)} 的理解`)}${understanding}${link}\n`) };
        return this.addNote(file, draft.file, { nature: "information", attachTo: card.id });
      } });
  }

  openReview(stage, selected) {
    const file = this.boardFile;
    const board = this.board;
    if (!file || !board) return;
    const definition = REVIEW_STAGES[stage];
    if (!definition) return;
    const subject = selected ?? board.cards.find((item) => item.id === board.topicCardId);
    const content = this.openSide(definition.title);
    if (subject) content.createEl("p", { cls: "eb-field-hint", text: subject.reason || boardTitle(subject.path) });
    const form = content.createEl("form", { cls: "eb-form" });
    const fields = definition.prompts.map((prompt) => {
      const field = form.createEl("label", { cls: "eb-field" });
      field.createSpan({ text: prompt });
      return field.createEl("textarea", { attr: { rows: 2, placeholder: "可留空" } });
    });
    const candidates = editableItems(board);
    const chosen = subject && stage !== "write" ? [subject] : [];
    const row = form.createDiv({ cls: "eb-picker-choice" });
    const select = row.createEl("select", { cls: "dropdown", attr: { "aria-label": "加入写作线索" } });
    select.createEl("option", { text: "选择一张相关卡片或关系", value: "" });
    for (const item of candidates) select.createEl("option", { text: item.reason || boardTitle(item.path), value: item.id });
    const add = row.createEl("button", { text: "加入线索", attr: { type: "button" } });
    const outline = form.createEl("ol", { cls: "eb-outline", attr: { "aria-label": "线索顺序" } });
    const renderOrder = (restore) => {
      outline.empty();
      chosen.forEach((item, index) => {
        const entry = outline.createEl("li");
        entry.createSpan({ text: item.reason || boardTitle(item.path) });
        for (const [delta, icon, label] of [[-1, "arrow-up", "上移"], [1, "arrow-down", "下移"], [0, "x", "移除"]]) {
          const button = iconButton(entry, icon, `${label}第 ${index + 1} 条线索`, () => {
            if (delta) [chosen[index], chosen[index + delta]] = [chosen[index + delta], chosen[index]];
            else chosen.splice(index, 1);
            renderOrder(index + delta);
          });
          button.disabled = delta !== 0 && (index + delta < 0 || index + delta >= chosen.length);
        }
      });
      if (restore != null) (outline.children[restore]?.querySelector("button:not(:disabled)") ?? select).focus();
    };
    add.addEventListener("click", () => {
      const item = candidates.find((entry) => entry.id === select.value);
      if (item && !chosen.includes(item)) { chosen.push(item); renderOrder(); }
    });
    renderOrder();
    const error = form.createDiv({ cls: "eb-error", attr: { role: "alert" } });
    const submit = form.createEl("button", { text: stage === "write" ? "创建写作草稿" : "记录为笔记", cls: "mod-cta", attr: { type: "submit" } });
    let draft;
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (submit.disabled) return;
      const answers = fields.map((field) => field.value.trim());
      if (!answers.some(Boolean) && (stage !== "write" || !chosen.length)) {
        error.textContent = stage === "write" ? "可以先写下写作意图，或加入一条线索。" : "需要记录时，先任选一个问题写下想法。";
        return;
      }
      submit.disabled = true;
      const title = `${definition.title} · ${boardTitle(subject?.path ?? file.path)}`;
      const path = [this.plugin.folders.notes, `${filenameFor(title.slice(0, 112))}.md`].filter(Boolean).join("/");
      const markdown = noteHeading(title) + answers.map((answer, index) => answer ? `## ${definition.prompts[index]}\n\n${answer}\n\n` : "").join("") +
        (chosen.length ? `## ${stage === "write" ? "写作线索" : "相关笔记"}\n\n${chosen.map((item, i) => {
          const target = this.app.vault.getAbstractFileByPath(item.path);
          return `${i + 1}. ${target instanceof TFile ? this.app.fileManager.generateMarkdownLink(target, path) : boardTitle(item.path)}`;
        }).join("\n")}\n` : "");
      try {
        if (draft?.markdown !== markdown) draft = { markdown, file: await this.plugin.createFile(this.plugin.folders.notes,
          filenameFor(title.slice(0, 112)), "md", markdown) };
        const id = await this.addNote(file, draft.file, { nature: definition.nature,
          review: { stage, subject: subject?.id ?? null } });
        if (file === this.boardFile && content.isConnected) {
          this.closeSide(false);
          if (stage === "write" && id) await this.preview(id);
        }
      } catch (cause) { error.textContent = cause.message; submit.disabled = false; }
    });
    fields[0]?.focus();
  }

  buildToolbar() {
    const toolbar = this.root.createDiv({ cls: "eb-toolbar", attr: { role: "toolbar", "aria-label": "证据板工具栏" } });
    this.toolbar = toolbar;
    toolbar.hidden = true;
    const grip = toolbar.createSpan({ cls: "eb-grip", attr: { "aria-label": "移动工具栏" } });
    setIcon(grip, "grip-vertical");
    setTooltip(grip, "移动工具栏", { placement: "top" });
    grip.addEventListener("pointerdown", (event) => this.dragToolbar(event, false));
    this.addButton = iconButton(toolbar, "file-plus-2", "新建笔记", () => this.promptNote());
    this.linkButton = iconButton(toolbar, "file-search", "引用已有笔记 (I)", () => this.pickNote());
    this.relateButton = iconButton(toolbar, "waypoints", "连接卡片 (R)", () => this.toggleRelation());
    this.fitButton = iconButton(toolbar, "scan", "适应画布 (0)", () => this.fitBoard());
    this.filterButton = iconButton(toolbar, "tags", "按标签找卡片 (/)", () => this.toggleFilter());
    this.helpButton = iconButton(toolbar, "keyboard", "快速开始 (?)", () => this.showKeys());
    this.childButton = iconButton(toolbar, "panels-top-left", "添加子板 (B)", () => this.pickChild());
    this.focusButton = iconButton(toolbar, "focus", "场景聚焦 (F)", () => this.toggleFocus());
    this.reviewButton = iconButton(toolbar, "list-checks", "结构检查 (C)", () => this.openCheck());
    this.graphButton = iconButton(toolbar, "network", "跨板总图 (G)", () => void this.plugin.openGraph().catch((cause) => this.report(cause)));
    this.documentButton = iconButton(toolbar, "file-output", "导出证据板文档", () => this.openDocumentExport());
    this.filterButton.setAttribute("aria-expanded", "false");
    const resize = toolbar.createSpan({ cls: "eb-toolbar-resize", attr: { "aria-label": "调整工具栏宽度" } });
    setTooltip(resize, "调整工具栏宽度", { placement: "top" });
    resize.addEventListener("pointerdown", (event) => this.dragToolbar(event, true));
    this.filterInput = toolbar.createEl("input", { cls: "eb-filter", type: "search", placeholder: "查找标签",
      attr: { "aria-label": "查找标签" } });
    this.filterInput.hidden = true;
    this.filterInput.addEventListener("input", () => {
      this.tagQuery = this.filterInput.value.trim().toLocaleLowerCase();
      this.render();
    });
  }

  toggleFilter() {
    const before = this.focusId ? this.captureScene() : null;
    if (this.focusId) {
      this.exitFocus();
      this.filterInput.hidden = true;
      this.render();
    }
    this.filterInput.hidden = !this.filterInput.hidden;
    this.filterButton.setAttribute("aria-expanded", String(!this.filterInput.hidden));
    if (!this.filterInput.hidden) this.filterInput.focus();
    else {
      this.filterInput.value = "";
      this.tagQuery = "";
      this.render();
      this.focusBoard();
    }
    this.positionToolbar();
    this.animateScene(before);
  }

  showKeys() {
    this.plugin.renderGuide(this.openSide("快速开始"));
    this.side.querySelector("button")?.focus();
  }

  openDocumentExport() {
    if (!this.boardFile || !this.board) return;
    this.finishKeyboardMotion();
    this.plugin.promptDocumentExport(this.boardFile);
  }

  positionToolbar() {
    if (!this.board) return;
    const position = this.toolbarDraft ?? this.board.toolbar;
    const width = clamp(position.width, 130, Math.max(130, this.root.clientWidth - 24));
    this.toolbar.style.width = `${width}px`;
    const maxX = Math.max(0, this.root.clientWidth - width - 24);
    const maxY = Math.max(0, this.root.clientHeight - this.toolbar.offsetHeight - 24);
    this.toolbar.style.left = `${12 + clamp(position.x, 0, 1) * maxX}px`;
    this.toolbar.style.top = `${12 + clamp(position.y, 0, 1) * maxY}px`;
  }

  dragToolbar(event, resizing) {
    if (event.button !== 0 || !this.boardFile || !this.board) return;
    event.preventDefault();
    const file = this.boardFile;
    const position = this.board.toolbar;
    const width = this.toolbar.offsetWidth;
    const travelX = Math.max(1, this.root.clientWidth - width - 24);
    const travelY = Math.max(1, this.root.clientHeight - this.toolbar.offsetHeight - 24);
    trackPointer(event, (dx, dy) => {
      this.toolbarDraft = resizing
        ? { ...position, width: clamp(width + dx, 130, Math.max(130, this.root.clientWidth - 24)) }
        : { ...position, x: clamp(position.x + dx / travelX, 0, 1), y: clamp(position.y + dy / travelY, 0, 1) };
      this.positionToolbar();
    }, (commit) => {
      const draft = this.toolbarDraft;
      this.toolbarDraft = null;
      this.positionToolbar();
      if (commit && draft) void this.change(file, (board) => { board.toolbar = draft; }).catch((cause) => this.report(cause));
    });
  }

  onKeyDown(event) {
    if (event.isComposing || event.metaKey || !this.board) return;
    const key = /^Key[A-Z]$/u.test(event.code) ? event.code.slice(3).toLowerCase() : event.key;
    const active = this.app.workspace.activeLeaf;
    if (active === this.leaf && this.side.contains(event.target) && key === "Enter" && event.ctrlKey && !event.altKey && !event.shiftKey) {
      const form = event.target.closest?.("form");
      const picking = event.target.closest?.(".eb-composition-picker textarea[readonly]");
      if (form && (!picking || picking.selectionStart === picking.selectionEnd)) {
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat) form.requestSubmit();
        return;
      }
    }
    if (event.defaultPrevented) return;
    let action;
    if (active === this.previewLeaf && event.altKey && !event.shiftKey && !event.ctrlKey && key === "w") {
      action = () => this.closePreview();
    } else if (active === this.leaf || this.root.contains(event.target)) {
      action = this.boardKeyAction(event, key);
    }
    if (!action || (event.repeat && (this.focusId || !Object.hasOwn(ARROWS, key)))) return;
    event.preventDefault();
    event.stopPropagation();
    action();
  }

  boardKeyAction(event, key) {
    if (key === "Escape" && !this.inline.hidden) return () => this.closeInline();
    if (key === "Escape" && !this.side.hidden && this.side.contains(event.target)) return () => this.closeSide();
    if (event.target === this.filterInput && key === "Escape") return () => this.toggleFilter();
    if (event.target.closest?.("input, textarea, select, [contenteditable], .modal-container, .menu, .suggestion-container, .eb-side, .eb-inline-prompt")) return null;
    if (event.altKey) return key === "ArrowUp" && !event.ctrlKey && !event.shiftKey && this.parents?.length ? () => this.returnParent() : null;
    if (event.ctrlKey && !event.shiftKey && key === "s") return () => {
      this.finishKeyboardMotion();
    };
    const item = this.selectedItem();
    if (!event.ctrlKey && !event.shiftKey && (key === "PageUp" || key === "PageDown")) {
      const body = this.widgets.get(item?.id)?.body;
      if (body && body.scrollHeight > body.clientHeight) return () => {
        body.scrollTop += (key === "PageUp" ? -1 : 1) * body.clientHeight * 0.85;
      };
    }
    if (Object.hasOwn(ARROWS, key)) {
      const resize = event.shiftKey && event.ctrlKey;
      if (!this.focusId && !this.relationMode && item && (event.shiftKey || this.moveMode) && (!event.ctrlKey || resize)) {
        return () => this.startKeyboardMotion(item, key, resize);
      }
      return event.ctrlKey || event.shiftKey ? null : () => this.selectNeighbor(ARROWS[key]);
    }
    if (event.ctrlKey || (event.shiftKey && key !== "?")) return null;
    if ((event.code === "Space" || key === " " || key === "Spacebar") && !this.board.topicCardId &&
        !event.target.closest?.("button")) return () => this.promptNote();
    if (key === "Enter" && !event.target.closest?.("button, a")) {
      return item ? () => this.activateItem(item.id) : () => this.focusBoard(this.board.topicCardId);
    }
    switch (key) {
      case "n": return () => this.promptNote();
      case "i": return () => this.pickNote();
      case "e": return item ? () => this.details(item.id) : null;
      case "t": return item && !item.from ? () => this.details(item.id, true) : null;
      case "r": return this.board.cards.length >= 2 ? () => this.toggleRelation() : null;
      case "m": return item && !this.focusId ? () => this.toggleMoveMode() : null;
      case "b": return () => this.pickChild();
      case "f": return this.board.cards.length ? () => this.toggleFocus() : null;
      case "g": return () => void this.plugin.openGraph().catch((cause) => this.report(cause));
      case "c": return () => this.openCheck();
      case "Delete": return item ? () => this.promptRemove(item.id) : null;
      case "Escape": return this.relationMode ? () => this.toggleRelation() : this.moveMode ? () => this.toggleMoveMode() :
        this.focusId ? () => this.toggleFocus() : null;
      case "/": return this.board.cards.length ? () => this.toggleFilter() : null;
      case "0": return this.board.cards.length ? () => this.fitBoard() : null;
      case "?": return () => this.showKeys();
      default: return null;
    }
  }

  selectedItem() {
    return this.board && editableItems(this.board).find((item) => item.id === this.selectedId);
  }

  select(id) {
    if (this.motion && this.motion.id !== id) this.finishKeyboardMotion();
    const previous = this.widgets.get(this.selectedId) ?? this.ropes.get(this.selectedId);
    previous?.element.classList.remove("eb-selected");
    previous?.lines?.classList.remove("eb-rope-active");
    const widget = this.widgets.get(id) ?? this.ropes.get(id);
    this.selectedId = widget ? id : null;
    widget?.element.classList.add("eb-selected");
    widget?.lines?.classList.add("eb-rope-active");
    return widget;
  }

  focusBoard(id = this.selectedId) {
    const widget = this.select(id);
    (widget?.element ?? this.root)?.focus({ preventScroll: true });
    if (!widget) return;
    const bounds = widget.element.getBoundingClientRect();
    const viewport = this.stage.getBoundingClientRect();
    const centerX = (bounds.left + bounds.right) / 2;
    const centerY = (bounds.top + bounds.bottom) / 2;
    this.camera.x += clamp(centerX, viewport.left + 36, Math.max(viewport.left + 36, viewport.right - 36)) - centerX;
    this.camera.y += clamp(centerY, viewport.top + 36, Math.max(viewport.top + 36, viewport.bottom - 65)) - centerY;
    this.applyCamera();
  }

  selectNeighbor([dx, dy]) {
    const center = (id, widget) => {
      const position = this.scene?.positions.get(id);
      if (position) return cardCenter(position);
      if (this.scene?.centerRope === id) return { x: 0, y: 0 };
      const { left, right, top, bottom } = widget.element.getBoundingClientRect();
      return { x: (left + right) / 2, y: (top + bottom) / 2 };
    };
    const ropes = this.focusId ? [...this.ropes].filter(([id]) => id === this.selectedId) : this.ropes;
    const candidates = [...this.widgets, ...(this.relationMode ? [] : ropes)];
    const current = candidates.find(([id]) => id === this.selectedId);
    if (!current) {
      this.focusBoard(candidates.some(([id]) => id === this.board.topicCardId) ? this.board.topicCardId : candidates[0]?.[0]);
      return;
    }
    const origin = center(...current);
    let next, shortest = Infinity, hasAligned = false;
    for (const [id, widget] of candidates) {
      const point = center(id, widget);
      const forward = (point.x - origin.x) * dx + (point.y - origin.y) * dy;
      const sideways = (point.y - origin.y) * dx - (point.x - origin.x) * dy;
      if (forward <= 2) continue;
      const aligned = Math.abs(sideways) <= forward;
      const distance = Math.hypot(forward, sideways * 2);
      if ((aligned && !hasAligned) || (aligned === hasAligned && distance < shortest)) {
        next = id;
        shortest = distance;
        hasAligned = aligned;
      }
    }
    if (next) {
      if (this.focusId && !this.relationMode) this.centerScene(next);
      else this.focusBoard(next);
    }
  }

  toggleMoveMode() {
    this.finishKeyboardMotion();
    this.moveMode = !this.moveMode;
    this.relationMode = null;
    this.showRelationPrompt();
    this.focusBoard();
  }

  onKeyUp(event) {
    const motion = this.motion;
    if (!motion) return;
    if (!motion.draft && motion.keys.has(event.key)) this.stepKeyboardMotion(motion, 0.021);
    motion.keys.delete(event.key);
    if (!motion.keys.size || (event.key === "Shift" && !this.moveMode) ||
        (event.key === "Control" && motion.resize)) this.finishKeyboardMotion();
  }

  startKeyboardMotion(item, key, resize) {
    const widget = this.widgets.get(item.id) ?? this.ropes.get(item.id);
    if (!widget || !this.boardFile) return;
    if (this.motion && this.motion.id === item.id && this.motion.resize === resize) {
      this.motion.keys.add(key);
      return;
    }
    this.finishKeyboardMotion();
    const origin = item.from ? (resize ? this.ropeSize(widget) : widget.labelAnchor) : widget.draftGeometry ?? item;
    if (!origin) return;
    const win = this.root.ownerDocument.defaultView;
    const motion = { id: item.id, file: this.boardFile, keys: new Set([key]), origin, widget, win,
      resize, rope: !!item.from, x: 0, y: 0, last: win.performance.now() };
    if (!motion.rope && !resize) motion.group = this.prepareMove(item, false);
    this.motion = motion;
    const tick = (time) => {
      if (this.motion !== motion) return;
      this.stepKeyboardMotion(motion, motion.draft ? clamp((time - motion.last) / 1000, 0, 0.034) : 0.021);
      motion.last = time;
      motion.frame = win.requestAnimationFrame(tick);
    };
    motion.frame = win.requestAnimationFrame(tick);
  }

  stepKeyboardMotion(motion, elapsed) {
    const direction = directionOf(motion.keys);
    const delta = (motion.resize ? 230 : 350) * elapsed / this.camera.zoom;
    motion.x += direction.x * delta;
    motion.y += direction.y * delta;
    const { origin, widget } = motion;
    if (motion.rope && motion.resize) {
      widget.draftSize = motion.draft = this.resizedRope(origin, motion.x, motion.y);
      this.sizeRope(widget, motion.draft);
    } else if (motion.rope) {
      widget.draftAnchor = motion.draft = { x: origin.x + motion.x, y: origin.y + motion.y };
    } else if (motion.group) {
      this.previewCardMove(motion.group, motion.x, motion.y);
      motion.draft = widget.draftGeometry;
    } else {
      widget.draftGeometry = motion.draft = { ...origin,
        width: Math.max(CARD_MIN_WIDTH, origin.width + motion.x), height: Math.max(CARD_MIN_HEIGHT, origin.height + motion.y) };
      this.cardGeometry(widget.element, motion.draft);
    }
    this.positionRopes();
  }

  finishKeyboardMotion() {
    const motion = this.motion;
    if (!motion) return;
    if (!motion.draft) this.stepKeyboardMotion(motion, 0.021);
    this.motion = null;
    motion.win.cancelAnimationFrame(motion.frame);
    const { id, file, widget, origin, draft } = motion;
    if (motion.rope && motion.resize) {
      this.saveRopeSize(file, id, widget, draft);
      return;
    }
    if (motion.rope) {
      this.saveRopeAnchor(file, id, widget, draft);
      return;
    }
    if (motion.group) { this.saveCardMove(file, motion.group); return; }
    void this.change(file, (board) => {
      const card = board.cards.find((entry) => entry.id === id);
      if (!card) return;
      card.width = Math.max(CARD_MIN_WIDTH, Math.round(card.width + draft.width - origin.width));
      card.height = Math.max(CARD_MIN_HEIGHT, Math.round(card.height + draft.height - origin.height));
      pruneDocks(board);
    }).catch((cause) => this.report(cause)).finally(() => {
      if (widget.draftGeometry === draft) widget.draftGeometry = null;
      if (this.boardFile === file) this.render();
    });
  }

  activateItem(id) {
    if (this.relationMode) {
      this.chooseEndpoint(id);
    } else if (this.focusId && id !== this.focusId) {
      this.centerScene(id);
    } else {
      void this.preview(id).catch((cause) => this.report(cause));
    }
  }

  promptNote() {
    if (!this.board || !this.boardFile) return;
    const file = this.boardFile;
    const topic = !this.board.topicCardId;
    let draft;
    this.startInline({ title: topic ? "你现在要思考什么？" : "这张笔记要说明哪一件事？", placeholder: "用一句话写下主题",
      submitLabel: "创建笔记", at: this.selectedId ? [this.selectedId] : [], submit: async (name) => {
        if (draft?.name !== name) {
          const note = await this.plugin.createFile(this.plugin.folders.notes, filenameFor(name), "md", noteHeading(name));
          draft = { name, note };
        }
        try {
          return await this.addNote(file, draft.note);
        } catch (cause) {
          throw new Error(`笔记已创建于 ${draft.note.path}。${cause.message}`);
        }
      } });
  }

  pickNote() {
    const file = this.boardFile;
    if (!file) return;
    new NotePicker(this.app, (note) => {
      void this.addNote(file, note).catch((cause) => this.report(cause));
    }).open();
  }

  async addNote(file, note, options = {}) {
    const child = options.kind === "board";
    const width = child ? 322 : 246;
    const height = child ? 192 : 94;
    const { x, y, zoom } = this.wholeCamera ?? this.camera;
    const left = (this.stage.clientWidth / 2 - x) / zoom - width / 2;
    const top = (this.stage.clientHeight / 2 - y) / zoom - height / 2;
    let added;
    await this.change(file, (board) => {
      if (options.kind === "board") {
        added = board.cards.find((card) => card.kind === "board" && card.path === note.path);
        if (added) return;
      }
      const topic = !board.topicCardId && options.kind !== "board";
      const card = {
        id: crypto.randomUUID(),
        path: note.path,
        createdAt: new Date().toISOString(),
        x: Math.round(left), y: Math.round(top), width, height,
        shape: "round",
        tags: [],
        nature: options.nature ?? null,
        display: { kind: "title" },
        ...(options.kind && { kind: options.kind }),
        ...(options.review && { review: options.review }),
      };
      const occupied = (x, y, margin) => board.cards.some((other) =>
        x < other.x + other.width + margin && x + width + margin > other.x &&
        y < other.y + other.height + margin && y + height + margin > other.y);
      const attachTo = board.cards.find((other) => other.id === options.attachTo);
      const spots = attachTo ? [[attachTo.x + attachTo.width, attachTo.y], [attachTo.x - width, attachTo.y],
        [attachTo.x, attachTo.y + attachTo.height], [attachTo.x, attachTo.y - height]] : [];
      const placement = spots.find(([x, y]) => !occupied(x, y, 0));
      if (placement) {
        [card.x, card.y] = placement;
        board.docks.push({ a: card.id, b: attachTo.id });
      } else {
        // Leave the new card near the viewport center without covering an existing one.
        for (let ring = 1; occupied(card.x, card.y, 16); ring++) {
          const places = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [-1, -1], [1, -1]];
          for (const [dx, dy] of places) {
            card.x = Math.round(left + dx * ring * (width + 24));
            card.y = Math.round(top + dy * ring * (height + 24));
            if (!occupied(card.x, card.y, 16)) break;
          }
        }
      }
      board.cards.push(card);
      added = card;
      if (topic) board.topicCardId = card.id;
    });
    if (this.boardFile === file) {
      this.exitFocus();
      this.tagQuery = "";
      this.filterInput.value = "";
      this.render();
      const camera = this.camera;
      const visibleX = added.x * camera.zoom + camera.x;
      const visibleY = added.y * camera.zoom + camera.y;
      const right = this.stage.clientWidth - 24 - width * camera.zoom;
      const bottom = this.stage.clientHeight - 56 - height * camera.zoom;
      camera.x += (right < 24 ? (right + 24) / 2 : clamp(visibleX, 24, right)) - visibleX;
      camera.y += (bottom < 24 ? (bottom + 24) / 2 : clamp(visibleY, 24, bottom)) - visibleY;
      this.applyCamera();
      this.focusBoard(added.id);
      return added.id;
    }
  }

  render() {
    const board = this.board;
    this.hint.hidden = !board || !!board.topicCardId;
    this.hint.classList.toggle("eb-pick-topic", !!board?.cards.length);
    this.toolbar.hidden = !board;
    const addLabel = board?.topicCardId ? "新建笔记 (N)" : "开始一个主题 (空格)";
    this.addButton.setAttribute("aria-label", addLabel);
    setTooltip(this.addButton, addLabel, { placement: "top" });
    this.linkButton.hidden = !board?.cards.length;
    this.relateButton.hidden = (board?.cards.length ?? 0) < 2;
    this.fitButton.hidden = !board?.cards.length;
    this.filterButton.hidden = !board?.cards.length;
    this.helpButton.hidden = !board;
    this.documentButton.hidden = !board;
    this.focusButton.hidden = !board?.cards.length;
    this.checkButtonVisibility();
    if (this.focusId && (!board || !editableItems(board).some((item) => item.id === this.focusId))) this.exitFocus();
    this.scene = this.focusId ? focusScene(board, this.focusId) : null;
    this.root.classList.toggle("eb-focus-mode", !!this.scene);
    const visible = (board?.cards ?? []).filter((card) => this.scene ? this.scene.positions.has(card.id) : this.matchesTag(card));
    this.noMatches.hidden = !!this.scene || !this.tagQuery || visible.length > 0 || !board;
    const visibleIds = new Set(visible.map((card) => card.id));
    for (const id of this.widgets.keys()) {
      if (!visibleIds.has(id)) this.removeWidget(id);
    }
    for (const card of visible) this.renderCard(card);
    this.renderRopes(visibleIds);
    if (this.selectedId && !this.widgets.has(this.selectedId) && !this.ropes.has(this.selectedId)) {
      this.finishKeyboardMotion();
      this.selectedId = null;
      this.moveMode = false;
    }
    if (this.relationMode && (visible.length < 2 ||
        (this.relationMode.from && !visibleIds.has(this.relationMode.from)))) this.relationMode = null;
    this.showRelationPrompt();
    this.refreshEnvironment();
    this.positionToolbar();
  }

  checkButtonVisibility() {
    const hasCards = !!this.board?.cards.length;
    this.childButton.hidden = !hasCards;
    this.reviewButton.hidden = !hasCards;
    this.graphButton.hidden = !hasCards;
  }

  matchesTag(card) {
    return !this.tagQuery || card.tags.some((tag) => tag.toLocaleLowerCase().includes(this.tagQuery));
  }

  makeWidget(card) {
    const element = this.world.createDiv({ cls: "eb-card", attr: { tabindex: "0", role: "group" } });
    const title = element.createDiv({ cls: "eb-card-title" });
    const nature = element.createDiv({ cls: "eb-card-nature" });
    const body = element.createDiv({ cls: "eb-card-body markdown-rendered" });
    const resize = element.createSpan({ cls: "eb-card-resize", attr: { "aria-label": "调整卡片大小" } });
    const widget = { element, title, nature, body, ticket: 0 };
    element.addEventListener("pointerdown", (event) => this.dragCard(event, card.id, false));
    resize.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
      this.dragCard(event, card.id, true);
    });
    this.bindItem(element, card.id, false);
    this.widgets.set(card.id, widget);
    return widget;
  }

  bindItem(element, id, isRelation) {
    const interactive = (event) => event.target.closest?.("a, button, .eb-card-resize");
    element.addEventListener("focus", () => this.select(id));
    element.addEventListener("click", (event) => {
      if (interactive(event)) return;
      if (this.focusId && !this.relationMode && id !== this.focusId) { this.centerScene(id); return; }
      this.focusBoard(id);
      if (this.relationMode && !isRelation) this.chooseEndpoint(id);
    });
    element.addEventListener("dblclick", (event) => {
      if (interactive(event) || this.relationMode) return;
      event.stopPropagation();
      this.activateItem(id);
    });
    element.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      this.select(id);
      const menu = new Menu();
      menu.addItem((item) => item.setTitle("打开笔记").setIcon("file-text")
        .onClick(() => this.preview(id).catch((cause) => this.report(cause))));
      menu.addItem((item) => item.setTitle(isRelation ? "关系绳详情" : "卡片详情").setIcon("settings-2")
        .onClick(() => this.details(id)));
      if (isRelation && this.board?.relations.some((relation) => relation.id === id && relation.anchor)) {
        menu.addItem((item) => item.setTitle("恢复自动走线").setIcon("route")
          .onClick(() => this.patchItem(this.boardFile, id, { anchor: null }).catch((cause) => this.report(cause))));
      }
      if (!isRelation && this.board.docks.some((dock) => dock.a === id || dock.b === id)) {
        menu.addItem((item) => item.setTitle("解除贴边").setIcon("unlink").onClick(() => {
          const file = this.boardFile;
          if (file) void this.change(file, (board) => { board.docks = board.docks.filter((dock) => dock.a !== id && dock.b !== id); })
            .catch((cause) => this.report(cause));
        }));
      }
      menu.addSeparator();
      menu.addItem((item) => item.setTitle("从板上移除").setIcon("x").onClick(() => this.promptRemove(id)));
      menu.showAtMouseEvent(event);
    });
  }

  removeWidget(id, widgets = this.widgets) {
    const widget = widgets.get(id);
    widget.ticket++;
    this.cardFits.delete(widget);
    if (widget.component) this.removeChild(widget.component);
    widget.element.remove();
    widget.lines?.remove();
    widgets.delete(id);
  }

  renderCard(card) {
    const widget = this.widgets.get(card.id) ?? this.makeWidget(card);
    const display = compositionFor(card.display);
    widget.element.dataset.shape = card.shape;
    widget.element.dataset.display = card.kind === "board" || display.parts.length || display.mode === "document" ? "content" : "title";
    widget.element.classList.toggle("eb-child-card", card.kind === "board");
    widget.element.classList.toggle("eb-content-only", !display.showTitle);
    widget.element.classList.toggle("eb-topic", card.id === this.board.topicCardId);
    widget.element.classList.toggle("eb-selected", card.id === this.selectedId);
    if (card.kind !== "board") {
      const nature = NATURES[card.nature];
      widget.nature.hidden = !nature || !display.showTitle;
      widget.nature.textContent = nature?.label ?? "";
    }
    widget.element.classList.toggle("eb-focus-center", card.id === this.focusId);
    const position = this.scene?.positions.get(card.id);
    if (position || !widget.draftGeometry) this.cardGeometry(widget.element, position ?? card);
    const key = JSON.stringify([card.path, card.display]);
    if (key === widget.displayKey) return;
    widget.displayKey = key;
    this.drawNote(card, widget);
  }

  cardGeometry(element, card) {
    element.style.left = `${card.x}px`;
    element.style.top = `${card.y}px`;
    element.style.setProperty("--eb-oval-inset", `${Math.round(card.width * 0.17)}px`);
    const widget = this.widgets.get(card.id);
    if (widget) this.setWidgetSize(widget, card);
  }

  setWidgetSize(widget, size) {
    if (widget.size?.width === size?.width && widget.size?.height === size?.height) return;
    widget.size = size && { width: size.width, height: size.height };
    widget.element.style.width = size ? `${size.width}px` : "";
    widget.element.style.height = size ? `${size.height}px` : "";
    this.queueCardFit(widget);
  }

  sizeRope(widget, size) {
    widget.element.classList.toggle("eb-sized-rope", !!size);
    this.setWidgetSize(widget, size);
  }

  queueCardFit(widget) {
    this.cardFits.add(widget);
    if (this.cardFitFrame != null) return;
    const win = this.root.ownerDocument.defaultView;
    this.cardFitFrame = win.requestAnimationFrame(() => {
      this.cardFitFrame = null;
      for (const item of this.cardFits) this.fitCardText(item);
      this.cardFits.clear();
    });
  }

  fitCardText(widget) {
    const { element, title, body } = widget;
    if (!element.isConnected || !widget.size || !element.clientWidth) return;
    const [minimum, maximum] = cardFontRange(widget.size, element.dataset.display === "title");
    const set = (size) => element.style.setProperty("--eb-card-font", `${size}px`);
    if (element.classList.contains("eb-image-card") || element.classList.contains("eb-child-card")) {
      set(Math.min(maximum, 22));
      return;
    }
    const fits = () => element.scrollHeight <= element.clientHeight + 2 &&
      (title.hidden || title.scrollHeight <= title.clientHeight + 2) &&
      (body.hidden || (body.scrollHeight <= body.clientHeight + 2 && body.scrollWidth <= body.clientWidth + 2));
    set(maximum);
    if (minimum === maximum || fits()) return;
    set(minimum);
    if (!fits()) return;
    let low = minimum, high = maximum - 1;
    while (low < high) {
      const next = Math.ceil((low + high) / 2);
      set(next);
      if (fits()) low = next;
      else high = next - 1;
    }
    set(low);
  }

  buildRopeLayer() {
    this.ropeLayer = svgElement(this.world, "svg", { class: "eb-rope-lines", width: 1, height: 1, "aria-hidden": "true" });
    this.focusLinks = svgElement(this.ropeLayer, "g", { class: "eb-focus-links" });
    const definitions = svgElement(this.ropeLayer, "defs", {});
    this.arrowId = `eb-arrow-${crypto.randomUUID()}`;
    const arrow = svgElement(definitions, "marker", {
      id: this.arrowId, markerWidth: 9, markerHeight: 8, refX: 8, refY: 4,
      orient: "auto-start-reverse", markerUnits: "userSpaceOnUse", viewBox: "0 0 9 8",
    });
    svgElement(arrow, "path", { class: "eb-arrow", d: "M 0 0 L 9 4 L 0 8 Z" });
    this.ropeLabels = this.world.createDiv({ cls: "eb-rope-labels" });
  }

  toggleRelation() {
    if (this.relationMode) this.relationMode = null;
    else if (this.widgets.size >= 2) this.relationMode = { from: null };
    else {
      new Notice("画布上需要有两张可见的卡片。");
      return;
    }
    this.finishKeyboardMotion();
    this.moveMode = false;
    this.showRelationPrompt();
    this.focusBoard(this.widgets.has(this.selectedId) ? this.selectedId : this.board.topicCardId);
  }

  showRelationPrompt() {
    const mode = this.relationMode;
    this.root.classList.toggle("eb-connecting", !!mode);
    this.root.classList.toggle("eb-moving", this.moveMode);
    this.relateButton.setAttribute("aria-pressed", String(!!mode));
    this.relationPrompt.hidden = !mode && !this.moveMode;
    const start = this.widgets.get(mode?.from);
    if (mode) this.relationPrompt.textContent = start
      ? `从「${start.title.textContent}」出发，选择另一张卡片 · Esc 取消`
      : "选择起点卡片 · 点击或按 Enter 确认";
    else if (this.moveMode) this.relationPrompt.textContent = "移动模式 · 按住方向键移动 · Esc 退出";
    for (const [id, widget] of this.widgets) widget.element.classList.toggle("eb-rope-origin", mode?.from === id);
  }

  chooseEndpoint(id) {
    const mode = this.relationMode;
    const file = this.boardFile;
    if (!mode || !file || !this.widgets.has(id)) return;
    if (!mode.from) {
      mode.from = id;
      this.showRelationPrompt();
      return;
    }
    if (mode.from === id) {
      new Notice("请选择另一张卡片作为终点。");
      return;
    }
    this.relationMode = null;
    this.showRelationPrompt();
    const relationId = crypto.randomUUID();
    let draft;
    this.startInline({ title: "它们为什么有关？", placeholder: "用一句话写下你看到的联系", submitLabel: "建立关系",
      at: [mode.from, id], maxLength: 500, submit: async (reason) => {
      if (draft?.reason !== reason) {
        const name = filenameFor(Array.from(reason).slice(0, 96).join("").trimEnd());
        const note = await this.plugin.createFile(this.plugin.folders.notes, name, "md", noteHeading(reason));
        draft = { reason, note };
      }
      try {
        await this.change(file, (board) => {
          if (!board.cards.some((card) => card.id === mode.from) || !board.cards.some((card) => card.id === id)) {
            throw new Error("找不到连线的其中一张卡片。");
          }
          if (board.relations.some((relation) => relation.id === relationId)) return;
          board.relations.push({
            id: relationId, from: mode.from, to: id, path: draft.note.path, reason,
            createdAt: new Date().toISOString(), direction: "forward", position: "above",
            attachments: [], display: { kind: "title" },
          });
        });
      } catch (cause) {
        throw new Error(`论证笔记已保存在 ${draft.note.path}。${cause.message}`);
      }
      return file === this.boardFile ? relationId : undefined;
    } });
  }

  makeRope(relation) {
    const element = this.ropeLabels.createDiv({ cls: "eb-rope-label", attr: { tabindex: "0", role: "group" } });
    const title = element.createDiv({ cls: "eb-rope-title", text: relation.reason });
    const body = element.createDiv({ cls: "eb-card-body markdown-rendered eb-rope-copy" });
    const materials = element.createDiv({ cls: "eb-rope-materials" });
    const resize = element.createSpan({ cls: "eb-card-resize", attr: { "aria-label": "调整关系卡片大小" } });
    const lines = svgElement(this.ropeLayer, "g", {});
    const connector = svgElement(lines, "path", { class: "eb-rope-connector" });
    const line = svgElement(lines, "path", { class: "eb-rope-stroke" });
    const hit = svgElement(lines, "path", { class: "eb-rope-hit" });
    this.bindItem(element, relation.id, true);
    this.bindItem(hit, relation.id, true);
    const widget = { element, title, body, materials, lines, connector, line, hit, ticket: 0 };
    element.addEventListener("pointerdown", (event) => this.dragRope(event, relation.id));
    resize.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
      this.dragRope(event, relation.id, true);
    });
    this.ropes.set(relation.id, widget);
    return widget;
  }

  renderRopes(visibleIds) {
    const relations = (this.board?.relations ?? []).filter((relation) => visibleIds.has(relation.from) && visibleIds.has(relation.to) &&
      (!this.scene || this.scene.ropes.has(relation.id)));
    const ids = new Set(relations.map((relation) => relation.id));
    for (const id of this.ropes.keys()) if (!ids.has(id)) this.removeWidget(id, this.ropes);
    const cards = new Map((this.board?.cards ?? []).map((card) => [card.id, card]));
    for (const relation of relations) {
      const widget = this.ropes.get(relation.id) ?? this.makeRope(relation);
      const focused = this.scene?.centerRope === relation.id;
      const size = focused ? this.scene.relationSize : widget.draftSize ?? relation.size;
      const display = compositionFor(relation.display);
      widget.element.dataset.position = focused ? "inline" : relation.position;
      widget.element.dataset.display = display.parts.length || display.mode === "document" || relation.attachments.length ? "content" : "title";
      this.sizeRope(widget, size);
      widget.element.classList.toggle("eb-focus-center", relation.id === this.focusId);
      widget.element.classList.toggle("eb-selected", relation.id === this.selectedId);
      widget.lines.classList.toggle("eb-rope-active", relation.id === this.selectedId);
      const arrow = `url(#${this.arrowId})`;
      widget.line.setAttribute("marker-start", relation.direction === "both" ? arrow : "none");
      widget.line.setAttribute("marker-end", relation.direction !== "none" ? arrow : "none");
      const key = JSON.stringify([relation.path, relation.display]);
      if (key !== widget.displayKey) {
        widget.displayKey = key;
        this.drawNote(relation, widget);
      }
      const materials = relation.attachments.map((id) => cards.get(id)).filter(Boolean);
      const materialsKey = JSON.stringify(materials.map((card) => [card.id, card.path]));
      if (materialsKey !== widget.materialsKey) {
        widget.materialsKey = materialsKey;
        widget.materials.empty();
        widget.materials.hidden = !materials.length;
        for (const card of materials) {
          const label = card.path.split("/").at(-1).replace(/\.md$/i, "");
          widget.materials.createEl("button", { text: label, attr: { type: "button", "aria-label": `打开关联材料 ${label}` } })
            .addEventListener("click", () => {
              if (this.scene?.positions.has(card.id)) this.centerScene(card.id);
              else void this.preview(card.id).catch((cause) => this.report(cause));
            });
        }
      }
    }
    this.positionRopes();
  }

  positionRopes() {
    this.focusLinks.replaceChildren();
    if (!this.board) return;
    const cards = this.scene?.positions ?? new Map(this.board.cards.map((card) => [card.id, this.widgets.get(card.id)?.draftGeometry ?? card]));
    const obstacles = [...this.widgets.keys()].map((id) => cards.get(id));
    const labelObstacles = obstacles.map((box) => ({ ...cardCenter(box), width: box.width, height: box.height }));
    const dimensions = new Map([...this.ropes].map(([id, { element }]) =>
      [id, { width: element.offsetWidth, height: element.offsetHeight }]));
    const routed = [];
    const groups = new Map();
    for (const relation of this.board.relations) {
      if (!this.ropes.has(relation.id)) continue;
      const pair = [relation.from, relation.to].sort().join("\0");
      if (!groups.has(pair)) groups.set(pair, []);
      groups.get(pair).push(relation);
    }
    for (const group of groups.values()) {
      group.forEach((relation, index) => {
        const from = cards.get(relation.from);
        const to = cards.get(relation.to);
        const widget = this.ropes.get(relation.id);
        const focused = this.scene?.centerRope === relation.id;
        const anchor = this.scene ? (focused ? this.scene.anchors.get(relation.id) : null) : widget.draftAnchor ?? relation.anchor;
        const position = widget.element.dataset.position;
        const a = cardCenter(from), b = cardCenter(to);
        const dx = b.x - a.x, dy = b.y - a.y;
        const length = Math.hypot(dx, dy) || 1;
        const axisX = Math.abs(dx) / length, axisY = Math.abs(dy) / length;
        const gap = length - (axisX * (from.width + to.width) + axisY * (from.height + to.height)) / 2;
        const curve = Math.max(0, 142 - gap) * 0.75 * (dx >= 0 ? -1 : 1) * (position === "below" ? -1 : 1);
        const offset = curve + (index - (group.length - 1) / 2) * (relation.from < relation.to ? 96 : -96);
        const target = anchor ?? this.scene?.anchors.get(relation.id) ??
          { x: (a.x + b.x) / 2 - dy / length * offset, y: (a.y + b.y) / 2 + dx / length * offset };
        const curvePath = this.scene && !anchor ? routeCurve(from, to, target,
          obstacles.filter((box) => box.id !== relation.from && box.id !== relation.to), routed.slice(-65)) :
          ropeCurve(from, to, target, anchor);
        const path = curveData(curvePath);
        routed.push(curvePath);
        widget.line.setAttribute("d", path);
        widget.hit.setAttribute("d", path);
        const middle = curvePoint(curvePath, .5);
        const { width, height } = dimensions.get(relation.id);
        const offsetY = position === "inline" ? 0 : (position === "above" ? -1 : 1) * (height / 2 + 9);
        const wanted = { x: middle.x, y: middle.y + offsetY, width, height };
        const label = anchor ? wanted : placeBox(wanted, labelObstacles, 7);
        const box = { x: label.x - width / 2, y: label.y - height / 2, width, height };
        obstacles.push(box);
        labelObstacles.push(label);
        widget.labelBox = box;
        const end = cardEdge(box, label, middle);
        widget.connector.setAttribute("d", label === wanted ? "" : `M ${middle.x} ${middle.y} L ${end.x} ${end.y}`);
        widget.labelAnchor = { x: label.x, y: label.y - offsetY };
        widget.element.style.left = `${widget.labelAnchor.x}px`;
        widget.element.style.top = `${widget.labelAnchor.y}px`;
      });
    }
    if (this.scene) {
      const link = (a, b) => svgElement(this.focusLinks, "path", { d: `M ${a.x} ${a.y} L ${b.x} ${b.y}` });
      for (const { a, b } of this.board.docks) {
        const left = cards.get(a), right = cards.get(b);
        if (left && right) link(cardEdge(left, cardCenter(left), cardCenter(right)), cardEdge(right, cardCenter(right), cardCenter(left)));
      }
      for (const relation of this.board.relations) {
        const target = this.ropes.get(relation.id)?.labelAnchor;
        if (!target) continue;
        for (const id of relation.attachments) {
          const card = cards.get(id);
          if (card) link(cardEdge(card, cardCenter(card), target), target);
        }
      }
    }
  }

  refreshNote(path, indexed) {
    if (!this.board) return;
    for (const item of editableItems(this.board)) {
      const widget = this.widgets.get(item.id) ?? this.ropes.get(item.id);
      if (widget && item.path === path) this.drawNote(item, widget, indexed);
    }
  }

  drawNote(card, widget, indexed) {
    const ticket = ++widget.ticket;
    void this.renderNote(card, widget, indexed, ticket).then(() => {
      if (ticket === widget.ticket) this.queueCardFit(widget);
      if (!card.from || ticket !== widget.ticket || this.ropeFrame) return;
      this.ropeFrame = this.root.ownerDocument.defaultView.requestAnimationFrame(() => {
        this.ropeFrame = null;
        this.positionRopes();
      });
    }).catch(() => {
      if (ticket === widget.ticket && widget.element.isConnected) widget.body.textContent = "无法读取笔记内容。";
    });
  }

  async renderNote(card, widget, indexed, ticket) {
    if (card.kind === "board") return this.renderChildCard(card, widget, ticket);
    const file = markdownNote(this.app.vault, card.path);
    const display = compositionFor(card.display);
    const full = display.mode === "document";
    const needsSource = card.from || full || display.parts.some((part) => part.kind === "paragraph" || part.kind === "excerpt");
    let source = indexed?.source;
    if (file && needsSource) {
      source ??= await this.app.vault.cachedRead(file);
      if (ticket !== widget.ticket) return;
    }
    const heading = source && card.from ? source.match(/^#[ \t]+(.+)$/mu)?.[1].trim().replace(/\\([\\`*_\[\]<>#])/gu, "$1") : null;
    const name = heading || card.reason || file?.basename || card.path.split("/").at(-1).replace(/\.md$/i, "");
    widget.title.textContent = name;
    widget.title.hidden = !display.showTitle;
    if (card.from) widget.title.title = name;
    widget.element.setAttribute("aria-label", name);
    widget.element.classList.toggle("eb-missing", !file);
    const markdown = full && file ? source.slice(getFrontMatterInfo(source).contentStart) : null;
    const cover = !!file && !card.from && (full ? standaloneImage(markdown) :
      display.parts.length === 1 && display.parts[0].kind === "image");
    widget.element.classList.toggle("eb-image-card", cover);
    widget.body.hidden = !!file && !full && !display.parts.length;
    const scrollTop = full && widget.body.classList.contains("eb-document-body") ? widget.body.scrollTop : 0;
    widget.body.classList.toggle("eb-document-body", full);
    if (widget.component) this.removeChild(widget.component);
    widget.component = null;
    widget.body.empty();
    if (!file) {
      widget.body.textContent = "找不到笔记文件";
      return;
    }

    if (!full && !display.parts.length) return;
    const component = this.addChild(new Component());
    widget.component = component;
    if (full) {
      const rendered = widget.body.createDiv({ cls: "eb-card-copy" });
      await MarkdownRenderer.render(this.app, markdown, rendered, file.path, component);
      if (ticket === widget.ticket) widget.body.scrollTop = scrollTop;
      return;
    }

    const cache = indexed?.cache ?? this.app.metadataCache.getFileCache(file);
    const sections = display.parts.some((part) => part.kind === "paragraph") ? noteSections(source, cache) : [];
    for (const part of display.parts) {
      if (ticket !== widget.ticket) return;
      if (part.kind === "image") {
        const container = widget.body.createDiv({ cls: "eb-content-image" });
        if (/^https?:\/\//i.test(part.link)) {
          container.createEl("img", { attr: { src: part.link, alt: "笔记图片", referrerpolicy: "no-referrer" } });
        } else {
          const image = this.app.metadataCache.getFirstLinkpathDest(part.link, file.path);
          if (image) container.createEl("img", { attr: { src: this.app.vault.getResourcePath(image), alt: image.basename } });
          else {
            widget.element.classList.remove("eb-image-card");
            container.textContent = "找不到选中的图片。";
          }
        }
        continue;
      }
      const markdown = part.kind === "excerpt" ? resolveExcerpt(source, part) : part.kind === "paragraph"
        ? resolveSection(sections, part)?.markdown ?? part.excerpt : part.markdown;
      const rendered = widget.body.createDiv({ cls: "eb-card-copy" });
      await MarkdownRenderer.render(this.app, markdown, rendered, file.path, component);
    }
  }

  async preview(id) {
    this.finishKeyboardMotion();
    const item = this.board && editableItems(this.board).find((candidate) => candidate.id === id);
    if (!item) return;
    if (item.kind === "board") return this.enterChild(item);
    const note = markdownNote(this.app.vault, item.path);
    if (!note) throw new Error(`找不到笔记 ${item.path}`);
    const workspace = this.app.workspace;
    const leaves = workspace.getLeavesOfType("markdown");
    if (!leaves.includes(this.previewLeaf)) {
      workspace.setActiveLeaf(this.leaf, { focus: false });
      this.previewLeaf = workspace.getLeaf("split", "vertical");
    }
    const leaf = this.previewLeaf;
    await leaf.openFile(note, { active: true, state: { mode: "source" } });
    if (workspace.activeLeaf === leaf && leaf.view instanceof MarkdownView) leaf.view.editor.focus();
  }

  closePreview() {
    const leaf = this.previewLeaf;
    if (!(leaf?.view instanceof MarkdownView) || this.closingPreview) return;
    this.closingPreview = true;
    void leaf.view.save().then(() => {
      if (this.previewLeaf !== leaf) return;
      this.previewLeaf = null;
      leaf.detach();
      if (!this.boardFile) return;
      this.app.workspace.setActiveLeaf(this.leaf, { focus: true });
      this.focusBoard();
    }).catch((cause) => this.report(cause)).finally(() => { this.closingPreview = false; });
  }

  details(id, focusTags = false) {
    this.finishKeyboardMotion();
    const file = this.boardFile;
    const item = this.board && editableItems(this.board).find((candidate) => candidate.id === id);
    if (!file || !item) return;
    const cardOptions = item.from ? this.board.cards.filter((card) => card.id !== item.from && card.id !== item.to)
      .map((card) => ({ id: card.id, label: card.path.split("/").at(-1).replace(/\.md$/i, "") })) : null;
    const side = this.openSide(item.from ? "关系绳详情" : item.kind === "board" ? "子板详情" : "卡片详情");
    if (item.nature === "data") side.createEl("button", { text: "写下我的理解", attr: { type: "button" } })
      .addEventListener("click", () => this.reflectOn(item));
    if (item.nature === "knowledge") side.createEl("button", { text: "检验这个观点", attr: { type: "button" } })
      .addEventListener("click", () => this.openReview("test", item));
    void new ItemDetails(this.app, side, item, (patch) => this.patchItem(file, id, patch), {
      focusTags, cardOptions, close: () => { if (this.boardFile === file && side.isConnected) this.closeSide(); },
    }).open().catch((cause) => this.report(cause));
  }

  patchItem(file, id, patch) {
    return this.change(file, (board) => {
      const item = editableItems(board).find((candidate) => candidate.id === id);
      if (!item) throw new Error("找不到要修改的卡片或关系绳。");
      Object.assign(item, patch);
      if (Object.hasOwn(patch, "width") || Object.hasOwn(patch, "height")) pruneDocks(board);
    });
  }

  promptRemove(id) {
    this.finishKeyboardMotion();
    const file = this.boardFile;
    const item = this.board && editableItems(this.board).find((entry) => entry.id === id);
    if (!file || !item) return;
    const widget = this.widgets.get(id) ?? this.ropes.get(id);
    const adjacent = this.board.relations.filter((relation) => relation.from === id || relation.to === id).length;
    const attachments = this.board.relations.filter((relation) => relation.attachments.includes(id)).length;
    const modal = new Modal(this.app);
    modal.setTitle("从板上移除");
    modal.contentEl.createEl("p", { text: `移除「${widget?.title.textContent || item.path}」？` });
    if (adjacent) modal.contentEl.createEl("p", { text: `与这张卡相连的 ${adjacent} 条关系绳也会移出当前板。` });
    if (attachments) modal.contentEl.createEl("p", { text: `这张卡也会从 ${attachments} 条关系绳的关联材料中移除。` });
    modal.contentEl.createEl("p", { text: "原始 Markdown 笔记及论证笔记会留在库中。" });
    const controls = modal.contentEl.createDiv({ cls: "modal-button-container" });
    const cancel = controls.createEl("button", { text: "取消" });
    cancel.addEventListener("click", () => modal.close());
    const remove = controls.createEl("button", { text: "移除", cls: "mod-warning" });
    remove.addEventListener("click", async () => {
      remove.disabled = true;
      try {
        await this.change(file, (board) => removeFromBoard(board, id));
        modal.close();
        if (this.boardFile === file) this.focusBoard(this.board?.topicCardId);
      } catch (cause) {
        this.report(cause);
        remove.disabled = false;
      }
    });
    modal.open();
    cancel.focus();
  }

  ropeSize(widget) {
    return widget.draftSize ?? widget.size ?? { width: Math.max(CARD_MIN_WIDTH, widget.element.offsetWidth),
      height: Math.max(CARD_MIN_HEIGHT, widget.element.offsetHeight) };
  }

  resizedRope(size, dx, dy) {
    return { width: Math.max(CARD_MIN_WIDTH, Math.round(size.width + dx)),
      height: Math.max(CARD_MIN_HEIGHT, Math.round(size.height + dy)) };
  }

  dragRope(event, id, resizing = false) {
    if (this.focusId || event.button !== 0 || event.target.closest?.("a, button") || this.relationMode) return;
    this.finishKeyboardMotion();
    const file = this.boardFile;
    const widget = this.ropes.get(id);
    const start = widget?.labelAnchor;
    if (!file || !start) return;
    if (resizing) {
      const size = this.ropeSize(widget);
      const position = widget.element.dataset.position;
      const factor = position === "above" ? -1 : position === "inline" ? 2 : 1;
      const zoom = this.camera.zoom;
      let draft;
      trackPointer(event, (dx, dy) => {
        widget.draftSize = draft = this.resizedRope(size, dx / zoom * 2, dy / zoom * factor);
        this.sizeRope(widget, draft);
        this.positionRopes();
      }, (commit) => {
        if (!draft) return;
        if (commit) this.saveRopeSize(file, id, widget, draft);
        else { widget.draftSize = null; this.render(); }
      });
      return;
    }
    const zoom = this.camera.zoom;
    let draft;
    trackPointer(event, (dx, dy) => {
      widget.draftAnchor = draft = { x: start.x + dx / zoom, y: start.y + dy / zoom };
      this.positionRopes();
    }, (commit) => {
      if (commit && draft) this.saveRopeAnchor(file, id, widget, draft);
      else if (draft) {
        widget.draftAnchor = null;
        this.positionRopes();
      }
    });
  }

  saveRopeAnchor(file, id, widget, anchor) {
    void this.patchItem(file, id, { anchor: { x: Math.round(anchor.x), y: Math.round(anchor.y) } })
      .catch((cause) => this.report(cause)).finally(() => {
        if (widget.draftAnchor === anchor) widget.draftAnchor = null;
        if (this.boardFile === file) this.positionRopes();
      });
  }

  saveRopeSize(file, id, widget, size) {
    void this.patchItem(file, id, { size }).catch((cause) => this.report(cause)).finally(() => {
      if (widget.draftSize === size) widget.draftSize = null;
      if (this.boardFile === file) this.render();
    });
  }

  dragCard(event, id, resizing) {
    if (this.focusId || this.relationMode || event.button !== 0 || event.target.closest?.("a") || !this.boardFile) return;
    this.finishKeyboardMotion();
    const file = this.boardFile;
    const card = this.board?.cards.find((candidate) => candidate.id === id);
    const widget = this.widgets.get(id);
    if (!card || !widget) return;
    event.stopPropagation();
    const zoom = this.camera.zoom;
    if (!resizing) {
      const move = this.prepareMove(card, event.altKey);
      trackPointer(event, (dx, dy) => {
        this.previewCardMove(move, dx / zoom, dy / zoom);
        this.positionRopes();
      }, (commit) => commit && move.drafts ? this.saveCardMove(file, move) : this.clearCardMove(move));
      return;
    }
    let patch;
    trackPointer(event, (dx, dy) => {
      patch = { width: Math.max(CARD_MIN_WIDTH, Math.round(card.width + dx / zoom)),
        height: Math.max(CARD_MIN_HEIGHT, Math.round(card.height + dy / zoom)) };
      widget.draftGeometry = { ...card, ...patch };
      this.cardGeometry(widget.element, widget.draftGeometry);
      this.positionRopes();
    }, (commit) => {
      widget.draftGeometry = null;
      if (commit && patch) {
        void this.patchItem(file, id, patch).catch((cause) => {
          this.render();
          this.report(cause);
        });
      } else if (patch) this.render();
    });
  }

  prepareMove(card, isolate) {
    const group = isolate ? new Set([card.id]) : dockedIds(this.board, card.id);
    const cards = this.board.cards.filter((item) => group.has(item.id))
      .map((item) => [item.id, this.widgets.get(item.id)?.draftGeometry ?? item]);
    const candidates = this.board.cards.filter((item) => !group.has(item.id) && this.widgets.has(item.id));
    return { id: card.id, origins: new Map(cards), candidates, isolate, drafts: null };
  }

  previewCardMove(move, dx, dy) {
    const base = move.origins.get(move.id);
    const position = { ...base, x: base.x + dx, y: base.y + dy };
    const snap = move.isolate ? { x: 0, y: 0 } : findSnap(position, move.candidates, this.camera.zoom);
    move.x = Math.round(dx + snap.x);
    move.y = Math.round(dy + snap.y);
    move.dock = snap.dock;
    move.drafts = new Map();
    for (const [id, origin] of move.origins) {
      const draft = { ...origin, x: origin.x + move.x, y: origin.y + move.y };
      move.drafts.set(id, draft);
      const widget = this.widgets.get(id);
      if (!widget) continue;
      widget.draftGeometry = draft;
      this.cardGeometry(widget.element, draft);
    }
    this.guides.hidden = !snap.guideX && !snap.guideY;
    this.guideX.hidden = !snap.guideX;
    this.guideY.hidden = !snap.guideY;
    if (snap.guideX) this.guideX.style.left = `${snap.guideX.line * this.camera.zoom + this.camera.x}px`;
    if (snap.guideY) this.guideY.style.top = `${snap.guideY.line * this.camera.zoom + this.camera.y}px`;
    this.guides.classList.toggle("eb-guide-dock", !!snap.dock);
  }

  clearCardMove(move) {
    for (const [id, draft] of move.drafts ?? []) {
      const widget = this.widgets.get(id);
      if (widget?.draftGeometry === draft) widget.draftGeometry = null;
    }
    if (!this.motion?.group) this.guides.hidden = true;
    if (this.board) this.render();
  }

  saveCardMove(file, move) {
    this.guides.hidden = true;
    void this.change(file, (board) => {
      for (const card of board.cards) if (move.origins.has(card.id)) { card.x += move.x; card.y += move.y; }
      if (move.isolate) board.docks = board.docks.filter(({ a, b }) => a !== move.id && b !== move.id);
      pruneDocks(board);
      if (move.dock && !dockedIds(board, move.id).has(move.dock)) {
        const card = board.cards.find((entry) => entry.id === move.id);
        const other = board.cards.find((entry) => entry.id === move.dock);
        if (card && other && touch(card, other)) board.docks.push({ a: move.id, b: move.dock });
      }
    }).catch((cause) => this.report(cause)).finally(() => this.clearCardMove(move));
  }

  pan(event) {
    if ((event.button !== 0 && event.button !== 1) || event.target.closest?.(".eb-card, .eb-rope-label, .eb-rope-hit")) return;
    event.preventDefault();
    this.clearSceneAnimations();
    this.root.focus({ preventScroll: true });
    const { x, y } = this.camera;
    this.stage.classList.add("eb-panning");
    trackPointer(event, (dx, dy) => {
      this.camera.x = x + dx;
      this.camera.y = y + dy;
      this.applyCamera();
    }, () => this.stage.classList.remove("eb-panning"));
  }

  zoom(event) {
    if (!this.board) return;
    const body = event.target.closest?.(".eb-card-body");
    if (!event.ctrlKey && body && body.scrollHeight > body.clientHeight) return;
    event.preventDefault();
    this.clearSceneAnimations();
    const bounds = this.stage.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? bounds.height : 1;
    const zoom = clamp(this.camera.zoom * Math.exp(-event.deltaY * scale * 0.0018), 0.08, 3);
    const ratio = zoom / this.camera.zoom;
    this.camera = { x: x - (x - this.camera.x) * ratio, y: y - (y - this.camera.y) * ratio, zoom };
    this.applyCamera();
  }

  fitBoard() {
    const width = this.stage.clientWidth;
    const height = this.stage.clientHeight;
    this.pendingFit = !width || !height;
    if (this.pendingFit) return;
    if (this.scene) {
      let horizontal = 128, vertical = 62;
      for (const { x, y, width, height } of this.scene.positions.values()) {
        horizontal = Math.max(horizontal, Math.abs(x), Math.abs(x + width));
        vertical = Math.max(vertical, Math.abs(y), Math.abs(y + height));
      }
      for (const { labelBox } of this.ropes.values()) {
        if (!labelBox) continue;
        const { x, y, width, height } = labelBox;
        horizontal = Math.max(horizontal, Math.abs(x), Math.abs(x + width));
        vertical = Math.max(vertical, Math.abs(y), Math.abs(y + height));
      }
      const x = width / 2, y = height * .48;
      const zoom = clamp(Math.min((x - 18) / horizontal, (y - 55) / vertical, (height - y - 68) / vertical), .46, 1.04);
      this.camera = { x, y, zoom };
      this.applyCamera();
      return;
    }
    const cards = (this.board?.cards ?? []).filter((card) => this.widgets.has(card.id));
    let left = 0, right = 0, top = 0, bottom = 0;
    if (cards.length) {
      left = right = cards[0].x;
      top = bottom = cards[0].y;
      for (const card of cards) {
        left = Math.min(left, card.x);
        right = Math.max(right, card.x + card.width);
        top = Math.min(top, card.y);
        bottom = Math.max(bottom, card.y + card.height);
      }
    }
    const zoom = clamp(Math.min((width - 96) / Math.max(1, right - left),
      (height - 128) / Math.max(1, bottom - top)), 0.08, 1);
    this.camera = { x: width / 2 - (left + right) * zoom / 2, y: height / 2 - (top + bottom) * zoom / 2, zoom };
    this.applyCamera();
  }

  resizeViewport() {
    this.positionToolbar();
    const width = this.stage.clientWidth;
    const height = this.stage.clientHeight;
    if (!width || !height) return;
    const previous = this.stageSize;
    if (previous?.width === width && previous.height === height && !this.pendingFit) return;
    this.clearSceneAnimations();
    this.stageSize = { width, height };
    if (this.scene) {
      if (previous && this.wholeCamera) {
        this.wholeCamera.x += (width - previous.width) / 2;
        this.wholeCamera.y += (height - previous.height) / 2;
      }
      this.render();
      this.fitBoard();
    }
    else if (this.pendingFit) this.fitBoard();
    else if (previous) {
      this.camera.x += (width - previous.width) / 2;
      this.camera.y += (height - previous.height) / 2;
      this.applyCamera();
    }
  }

  applyCamera() {
    const { x, y, zoom } = this.camera;
    this.world.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
    this.positionInline();
  }
}

class BoardGraph extends ItemView {
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.camera = { x: 0, y: 0, zoom: 1 };
    this.ticket = 0;
    this.animations = new Set();
  }

  getViewType() { return GRAPH_VIEW; }
  getDisplayText() { return "跨板总图"; }
  getIcon() { return "network"; }

  async onOpen() {
    this.contentEl.addClass("eb-view");
    this.root = this.contentEl.createDiv({ cls: "eb-board eb-graph", attr: { tabindex: "0", "aria-label": "跨板总图" } });
    this.stage = this.root.createDiv({ cls: "eb-graph-stage" });
    const header = this.root.createDiv({ cls: "eb-graph-controls" });
    this.search = header.createEl("input", { type: "search", placeholder: "查找证据板或笔记",
      attr: { "aria-label": "查找证据板或笔记" } });
    this.fitButton = header.createEl("button", { text: "适应总图", attr: { type: "button" } });
    this.fitButton.addEventListener("click", () => { this.clearAnimation(); this.fit(); });
    this.focusButton = header.createEl("button", { text: "聚焦", attr: { type: "button", "aria-keyshortcuts": "F Escape" } });
    this.focusButton.addEventListener("click", () => this.toggleScene());
    this.focusName = header.createDiv({ cls: "eb-graph-center-name", attr: { role: "status" } });
    this.focusName.hidden = true;
    this.search.addEventListener("input", () => this.highlight());
    this.search.addEventListener("keydown", (event) => {
      if (event.key === "Enter") { const match = this.matches()[0]; if (match) this.select(match.path, true); }
    });
    this.svg = svgElement(this.stage, "svg", { class: "eb-graph-svg", role: "group", "aria-label": "证据板与笔记的关系网络" });
    this.world = svgElement(this.svg, "g", {});
    this.edgeLayer = svgElement(this.world, "g", {});
    this.nodeLayer = svgElement(this.world, "g", {});
    this.side = this.root.createEl("aside", { cls: "eb-graph-info", attr: { "aria-label": "图谱节点详情" } });
    this.root.addEventListener("keydown", (event) => this.graphKeyDown(event));
    this.stage.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.target.closest?.(".eb-graph-node")) return;
      this.clearAnimation();
      this.root.focus({ preventScroll: true });
      const start = { ...this.camera };
      trackPointer(event, (dx, dy) => { this.camera.x = start.x + dx; this.camera.y = start.y + dy; this.transform(); }, () => {});
    });
    this.stage.addEventListener("wheel", (event) => {
      event.preventDefault();
      if (this.drag?.held) return;
      this.clearAnimation();
      const bounds = this.stage.getBoundingClientRect();
      const x = event.clientX - bounds.left, y = event.clientY - bounds.top;
      const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? bounds.height : 1;
      const zoom = clamp(this.camera.zoom * Math.exp(-event.deltaY * scale * 0.002), 0.05, 3);
      const ratio = zoom / this.camera.zoom;
      this.camera = { x: x - (x - this.camera.x) * ratio, y: y - (y - this.camera.y) * ratio, zoom };
      this.transform();
    }, { passive: false });
    for (const type of ["modify", "create", "delete", "rename"]) this.registerEvent(this.app.vault.on(type, (file) => {
      if (file.extension !== EXTENSION) return;
      clearTimeout(this.refreshTimer);
      this.refreshTimer = setTimeout(() => void this.reload(), 220);
    }));
    const resize = new ResizeObserver(() => {
      if (this.pendingFit || this.sceneCenter) {
        this.clearAnimation();
        this.fit();
      }
    });
    resize.observe(this.stage);
    this.register(() => resize.disconnect());
    await this.reload();
  }

  async onClose() {
    this.ticket++;
    clearTimeout(this.refreshTimer);
    this.interruptDrag();
    this.clearAnimation();
  }

  async reload() {
    const ticket = ++this.ticket;
    const graph = collectGraph(await this.plugin.boardIndex());
    if (ticket !== this.ticket) return;
    const key = JSON.stringify([...graph.nodes.keys()].concat(graph.edges));
    if (this.graphKey === key) return;
    this.graphKey = key;
    const first = !this.graph;
    this.interruptDrag();
    this.clearAnimation();
    const previous = this.positions;
    this.graph = graph;
    this.positions = layoutGraph(graph);
    for (const [path, point] of this.positions) {
      const old = previous?.get(path);
      if (old) { point.x = old.x; point.y = old.y; }
    }
    if (!graph.nodes.has(this.selected)) this.selected = null;
    if (this.sceneCenter && !graph.nodes.has(this.sceneCenter)) {
      this.sceneCenter = null;
      this.scene = null;
      this.camera = this.wholeCamera;
      this.wholeCamera = null;
    }
    this.draw();
    if (first || this.pendingFit) this.fit();
  }

  draw() {
    this.edgeLayer.replaceChildren();
    this.nodeLayer.replaceChildren();
    const preferred = { child: 0, contains: 1 };
    const links = graphLinks(this.graph.edges).sort((a, b) => preferred[a.kind] - preferred[b.kind]);
    this.linksByPath = new Map([...this.positions.keys()].map((path) => [path, []]));
    this.lines = links.map((edge) => {
      const link = { edge, el: svgElement(this.edgeLayer, "path", { class: `eb-graph-edge eb-edge-${edge.kind}` }) };
      this.linksByPath.get(edge.from).push(link);
      this.linksByPath.get(edge.to).push(link);
      return link;
    });
    this.elements = new Map();
    this.glyphs = new Map();
    for (const node of this.graph.nodes.values()) {
      const el = svgElement(this.nodeLayer, "g", { role: "button", tabindex: 0, "aria-label": `${node.kind === "board" ? "证据板" : "笔记"} ${node.title}`,
        class: `eb-graph-node eb-node-${node.kind}` });
      const dot = svgElement(el, "circle", { class: "eb-graph-dot" });
      const target = svgElement(el, "circle", { r: 19, class: "eb-graph-hit", "aria-hidden": "true" });
      svgElement(el, "title", {}).textContent = node.title;
      const label = svgElement(el, "g", { class: "eb-graph-label", "aria-hidden": "true" });
      const frame = svgElement(label, "rect", { x: 0, width: 56, height: 21, rx: 6 });
      const text = svgElement(label, "text", { "text-anchor": "middle" });
      text.textContent = graphLabel(node);
      this.glyphs.set(node.path, { dot, target, frame, text });
      el.addEventListener("pointerdown", (event) => this.startNodeDrag(event, node.path));
      el.addEventListener("pointerenter", () => { this.hovered = node.path; this.highlightGraph(); });
      el.addEventListener("pointerleave", () => { if (this.hovered === node.path) this.hovered = null; this.highlightGraph(); });
      el.addEventListener("click", () => {
        if (this.draggedClick === node.path) return;
        if (this.sceneCenter) this.focusNode(node.path);
        else this.select(node.path);
      });
      el.addEventListener("dblclick", () => { if (this.draggedClick !== node.path) this.openFile(node.path); });
      el.addEventListener("focus", () => {
        if (!this.sceneCenter && el.matches(":focus-visible") && this.selected !== node.path) this.select(node.path, true);
      });
      el.addEventListener("keydown", (event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        this.openFile(node.path);
      });
      this.elements.set(node.path, el);
    }
    if (this.sceneCenter) this.scene = graphFocusPositions(this.positions, this.sceneCenter, this.neighbors(this.sceneCenter));
    this.renderGraph();
  }

  visiblePositions() { return this.scene ?? this.positions; }

  neighbors(path) {
    return new Set((this.linksByPath.get(path) ?? []).map(({ edge }) => edge.from === path ? edge.to : edge.from));
  }

  radius(point) { return point.path === this.sceneCenter ? 19 : point.node.kind === "board" ? 11 : 7; }

  renderGraph() {
    const points = this.visiblePositions();
    for (const [path, el] of this.elements) {
      const point = points.get(path);
      el.classList.toggle("eb-graph-hidden", !point);
      el.classList.toggle("eb-graph-center", path === this.sceneCenter);
      el.setAttribute("tabindex", point ? "0" : "-1");
      el.setAttribute("aria-hidden", String(!point));
      if (!point) continue;
      const { dot, target, frame, text } = this.glyphs.get(path);
      const radius = this.radius(point);
      dot.setAttribute("r", radius);
      target.setAttribute("r", Math.max(18, radius + 5));
      frame.setAttribute("x", -point.width / 2);
      frame.setAttribute("width", point.width);
      frame.setAttribute("y", radius + 3);
      text.setAttribute("y", radius + 17);
    }
    for (const link of this.lines) {
      link.visible = points.has(link.edge.from) && points.has(link.edge.to);
      link.el.classList.toggle("eb-graph-hidden", !link.visible);
    }
    this.updateGeometry(points.keys(), true);
    const focused = !!this.sceneCenter;
    this.root.classList.toggle("eb-graph-focused", focused);
    this.focusButton.textContent = focused ? "返回总图" : "聚焦";
    this.focusButton.setAttribute("aria-pressed", String(focused));
    this.focusButton.disabled = points.size === 0;
    this.fitButton.textContent = focused ? "适应聚焦" : "适应总图";
    this.focusName.textContent = focused ? this.graph.nodes.get(this.sceneCenter).title : "";
    this.focusName.hidden = !focused;
    this.highlight();
    this.transform();
  }

  updateGeometry(paths, route) {
    const points = this.visiblePositions();
    const dirty = new Set();
    for (const path of paths) {
      const point = points.get(path);
      if (!point) continue;
      this.elements.get(path).setAttribute("transform", `translate(${point.x} ${point.y})`);
      for (const link of this.linksByPath.get(path)) if (link.visible) dirty.add(link);
    }
    const blockers = route && [...points.values()].map(({ path, x, y, width, height }) =>
      ({ path, x: x - width / 2, y: y - height / 2 + 8, width, height }));
    const routed = [];
    const asNode = (point) => {
      const radius = this.radius(point);
      return { x: point.x - radius, y: point.y - radius, width: radius * 2, height: radius * 2, shape: "oval" };
    };
    const links = route ? this.lines.filter((link) => dirty.has(link)) : dirty;
    for (const link of links) {
      const { from, to } = link.edge;
      const a = points.get(from), b = points.get(to);
      const target = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      const dx = b.x - a.x, dy = b.y - a.y;
      const span = Math.hypot(dx, dy) || 1;
      let curve;
      if (route) {
        curve = routeCurve(asNode(a), asNode(b), target, blockers.filter(({ path }) => path !== from && path !== to), routed.slice(-75));
        link.bend = ((curve.bend.y - target.y) * dx - (curve.bend.x - target.x) * dy) / span;
        routed.push(curve);
      } else {
        const offset = clamp(link.bend, -span * .7, span * .7) / span;
        curve = ropeCurve(asNode(a), asNode(b), { x: target.x - dy * offset, y: target.y + dx * offset });
      }
      link.el.setAttribute("d", curveData(curve));
    }
  }

  startNodeDrag(event, path) {
    if (event.button !== 0 || this.drag?.held) return;
    event.stopPropagation();
    this.interruptDrag();
    this.clearAnimation();
    this.draggedClick = null;
    const points = this.visiblePositions();
    const point = points.get(path);
    const start = { x: point.x, y: point.y };
    const drag = { point, points, neighbors: this.neighbors(path), original: new Map([[path, start]]), held: true,
      moved: false, settle: 0, win: this.root.ownerDocument.defaultView };
    this.drag = drag;
    const zoom = this.camera.zoom;
    drag.cancel = trackPointer(event, (dx, dy) => {
      if (this.drag !== drag) return;
      drag.moved = true;
      this.draggedClick = path;
      this.root.classList.add("eb-graph-dragging");
      point.x = start.x + dx / zoom;
      point.y = start.y + dy / zoom;
      this.queueDrag(drag);
    }, (commit) => {
      if (this.drag !== drag) return;
      drag.held = false;
      drag.cancel = null;
      this.root.classList.remove("eb-graph-dragging");
      if (!commit) {
        this.interruptDrag();
        if (!drag.moved) return;
        for (const [id, position] of drag.original) Object.assign(points.get(id), position);
        this.updateGeometry(drag.original.keys(), true);
      } else {
        drag.settle = motionAllowed(this.stage) ? 13 : 0;
        this.queueDrag(drag);
      }
    });
  }

  queueDrag(drag) {
    if (drag.frame != null) return;
    drag.frame = drag.win.requestAnimationFrame(() => {
      drag.frame = null;
      if (this.drag !== drag) return;
      const strength = drag.held ? 1 : drag.settle / 13;
      const changed = graphDragStep(drag.points, drag.point, drag.neighbors, drag.original, strength);
      this.updateGeometry(changed, false);
      if (drag.held) return;
      if (drag.settle-- > 0 && changed.size > 1) this.queueDrag(drag);
      else {
        this.drag = null;
        this.updateGeometry(drag.original.keys(), true);
      }
    });
  }

  interruptDrag() {
    const drag = this.drag;
    if (!drag) return;
    this.drag = null;
    if (drag.frame != null) drag.win.cancelAnimationFrame(drag.frame);
    drag.cancel?.();
    this.root.classList.remove("eb-graph-dragging");
    if (drag.moved) this.updateGeometry(drag.original.keys(), false);
  }

  toggleScene() {
    if (!this.positions?.size) return;
    if (this.sceneCenter) this.focusNode(null);
    else {
      const defaultNode = [...this.positions.values()].find(({ node, path }) =>
        node.kind === "board" && this.linksByPath.get(path).length);
      this.focusNode(this.selected ?? this.matches()[0]?.path ?? defaultNode?.path ?? this.positions.keys().next().value);
    }
  }

  focusNode(path) {
    if (path === this.sceneCenter || (path && !this.positions.has(path))) return;
    this.interruptDrag();
    const before = this.captureAnimation();
    this.clearAnimation();
    if (path) {
      this.wholeCamera ??= { ...this.camera };
      this.sceneCenter = path;
      this.selected = path;
      this.scene = graphFocusPositions(this.positions, path, this.neighbors(path));
    } else {
      this.sceneCenter = null;
      this.scene = null;
      this.camera = this.wholeCamera;
      this.wholeCamera = null;
    }
    this.hovered = null;
    this.renderGraph();
    if (path) this.fit();
    this.elements.get(this.selected)?.focus({ preventScroll: true });
    this.animateGraph(before);
  }

  captureAnimation() {
    if (!motionAllowed(this.stage) || !this.stage.clientWidth) return null;
    const stage = this.stage.getBoundingClientRect();
    const points = new Map();
    for (const path of this.visiblePositions().keys()) {
      const { left, right, top, bottom } = this.glyphs.get(path).dot.getBoundingClientRect();
      points.set(path, { x: (left + right) / 2 - stage.left, y: (top + bottom) / 2 - stage.top });
    }
    const view = this.root.ownerDocument.defaultView;
    const lines = new Map(this.lines.filter((link) => link.visible).map(({ el }) => {
      const data = view.getComputedStyle(el).getPropertyValue("d").match(/^path\("(.*)"\)$/)?.[1] ?? el.getAttribute("d");
      return [el, data];
    }));
    return { points, lines, camera: { ...this.camera } };
  }

  clearAnimation() {
    for (const animation of this.animations) animation.cancel();
    this.animations.clear();
  }

  animateGraph(before) {
    if (!before) return;
    const camera = this.camera;
    const play = (el, frames) => {
      const animation = el.animate(frames, { duration: 255, easing: SCENE_EASING, fill: "backwards" });
      this.animations.add(animation);
      animation.onfinish = () => this.animations.delete(animation);
    };
    for (const [path, point] of this.visiblePositions()) {
      const previous = before.points.get(path);
      const el = this.elements.get(path);
      if (!previous) { play(el, [{ opacity: 0 }, { opacity: 1 }]); continue; }
      const x = (previous.x - camera.x) / camera.zoom - point.x;
      const y = (previous.y - camera.y) / camera.zoom - point.y;
      play(el, [{ translate: `${x}px ${y}px` }, { translate: "0 0" }]);
    }
    for (const { el, visible } of this.lines) {
      if (!visible) continue;
      const previous = before.lines.get(el);
      play(el, previous ? [{ d: scenePath(previous, before.camera, camera) },
        { d: `path("${el.getAttribute("d")}")` }] : [{ opacity: 0 }, { opacity: 1 }]);
    }
  }

  graphKeyDown(event) {
    const key = event.key;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (key === "Escape" && this.sceneCenter) {
      event.preventDefault();
      event.stopPropagation();
      this.toggleScene();
      return;
    }
    if (event.target.closest?.("input, textarea, [contenteditable=true]")) return;
    if (key.toLowerCase() === "f") {
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) this.toggleScene();
      return;
    }
    if (!Object.hasOwn(ARROWS, key) || !this.selected) return;
    const [dx, dy] = ARROWS[key];
    const points = this.visiblePositions();
    const origin = points.get(this.selected);
    if (event.shiftKey) {
      this.clearAnimation();
      const original = new Map([[origin.path, { x: origin.x, y: origin.y }]]);
      origin.x += dx * 16 / this.camera.zoom;
      origin.y += dy * 16 / this.camera.zoom;
      this.updateGeometry(graphDragStep(points, origin, this.neighbors(origin.path), original, .4), true);
    } else if (this.sceneCenter) {
      let path, closest = Infinity;
      for (const point of points.values()) {
        const x = point.x - origin.x, y = point.y - origin.y;
        const forward = x * dx + y * dy;
        if (forward <= 1) continue;
        const distance = Math.hypot(forward, (x * dy - y * dx) * 2.5);
        if (distance < closest) { path = point.path; closest = distance; }
      }
      if (path) this.focusNode(path);
    } else return;
    event.preventDefault();
    event.stopPropagation();
  }

  matches() {
    const query = this.search.value.trim().toLocaleLowerCase();
    return query && this.graph ? [...this.graph.nodes.values()].filter((node) => node.path.toLocaleLowerCase().includes(query)) : [];
  }

  select(path, center = false) {
    if (!this.graph.nodes.has(path)) return;
    if (this.sceneCenter && path !== this.sceneCenter) { this.focusNode(path); return; }
    this.selected = path;
    if (center && !this.sceneCenter) {
      const point = this.positions.get(path);
      this.camera.zoom = Math.max(this.camera.zoom, .85);
      this.camera.x = this.stage.clientWidth / 2 - point.x * this.camera.zoom;
      this.camera.y = this.stage.clientHeight / 2 - point.y * this.camera.zoom;
      this.transform();
    }
    this.highlight();
  }

  highlight() {
    if (!this.graph) return;
    this.highlightGraph();
    const matches = this.matches();
    const query = !!this.search.value.trim();
    this.side.empty();
    if (query) {
      this.side.createEl("h3", { text: `搜索结果（${matches.length}）` });
      for (const match of matches.slice(0, 30)) this.addInfoButton(match.title, () => this.select(match.path, true));
    }
    const node = this.graph.nodes.get(this.selected);
    if (!node) {
      if (!query) {
        if (this.graph.nodes.size) {
          this.side.createEl("p", { text: "总图显示证据板、子板和被两块以上证据板引用的笔记。" });
          this.side.createEl("p", { text: "拖动节点可调整位置。选中节点后按 F 聚焦。" });
        } else this.side.createEl("p", { text: "创建第一块证据板后，图谱会显示在这里。" });
      }
      return;
    }
    this.side.createEl("h3", { text: node.title });
    this.addInfoButton(node.kind === "board" ? "打开证据板" : "打开 Markdown 笔记", () => this.openFile(node.path));
    if (node.boards.size) {
      this.side.createEl("h4", { text: "所在证据板" });
      for (const path of node.boards) this.addInfoButton(boardTitle(path), () => this.openFile(path));
    }
    if (node.kind === "board") {
      for (const [kind, heading] of [["child", "子板"], ["contains", "共用笔记"]]) {
        const items = this.graph.edges.filter((edge) => edge.kind === kind && edge.from === node.path);
        if (!items.length) continue;
        this.side.createEl("h4", { text: heading });
        for (const edge of items) this.addInfoButton(this.graph.nodes.get(edge.to).title, () => this.select(edge.to, true));
      }
    }
  }

  highlightGraph() {
    const current = this.hovered ?? this.selected;
    const matches = this.matches();
    const nearby = new Set(matches.map(({ path }) => path));
    if (current) { nearby.add(current); for (const path of this.neighbors(current)) nearby.add(path); }
    for (const { edge, el } of this.lines) {
      const relevant = edge.from === current || edge.to === current;
      el.classList.toggle("eb-graph-highlight", relevant);
    }
    for (const [path, el] of this.elements) {
      el.classList.toggle("eb-graph-highlight", path === this.selected || path === this.hovered);
      el.classList.toggle("eb-graph-nearby", nearby.has(path));
    }
  }

  addInfoButton(text, action) { this.side.createEl("button", { text, attr: { type: "button" } }).addEventListener("click", action); }

  openFile(path) {
    const file = this.app.vault.getAbstractFileByPath(path);
    if (!(file instanceof TFile)) { new Notice(`找不到 ${path}`); return; }
    void this.app.workspace.getLeaf("tab").openFile(file, { active: true }).catch((cause) => new Notice(cause.message));
  }

  fit() {
    if (!this.positions) return;
    const width = this.stage.clientWidth, height = this.stage.clientHeight;
    this.pendingFit = !width || !height;
    if (this.pendingFit) return;
    const bounds = boxBounds(this.visiblePositions().values());
    if (this.sceneCenter) {
      const x = width / 2, y = height / 2 + 23;
      const horizontal = Math.max(1, -bounds.x, bounds.x + bounds.width);
      const vertical = Math.max(1, -bounds.y, bounds.y + bounds.height);
      const zoom = clamp(Math.min((x - 24) / horizontal, (height / 2 - 78) / vertical), .25, 1.4);
      this.camera = { x, y, zoom };
      this.transform();
      return;
    }
    const zoom = clamp(Math.min((width - 38) / bounds.width, (height - 95) / bounds.height), 0.05, 1.25);
    this.camera = { x: width / 2 - (bounds.x + bounds.width / 2) * zoom,
      y: height / 2 + 20 - (bounds.y + bounds.height / 2) * zoom, zoom };
    this.transform();
  }

  transform() {
    this.root.classList.toggle("eb-graph-overview", this.camera.zoom < .59);
    this.world.setAttribute("transform", `translate(${this.camera.x} ${this.camera.y}) scale(${this.camera.zoom})`);
  }
}

class BoardSettings extends PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    this.containerEl.empty();
    this.folderSetting("证据板文件夹", "boards");
    this.folderSetting("新建笔记文件夹", "notes");
    new Setting(this.containerEl).setName("快捷键")
      .setDesc("在板上按 ? 或使用键盘图标查看操作。可在 Obsidian 的「快捷键」里给证据板命令另外分配按键。");
  }

  folderSetting(label, key) {
    const setting = new Setting(this.containerEl).setName(label).setDesc("填写库内相对路径。留空使用库的根目录。");
    setting.addText((text) => text.setValue(this.plugin.folders[key]).onChange(async (input) => {
      try {
        const next = { ...this.plugin.folders, [key]: vaultFolder(input) };
        this.plugin.folders = next;
        await this.plugin.saveSettings();
        setting.setDesc("填写库内相对路径。留空使用库的根目录。");
      } catch (cause) {
        setting.setDesc(cause.message);
      }
    }));
  }
}

module.exports = class EvidenceBoardPlugin extends Plugin {
  async onload() {
    const data = await this.loadData();
    const saved = data && typeof data === "object" && !Array.isArray(data) ? data : {};
    this.savedSettings = saved;
    this.settingsWrites = Promise.resolve();
    this.firstBoardExampleShown = saved.firstBoardExampleShown === true;
    this.folders = { ...DEFAULT_FOLDERS };
    for (const key of Object.keys(DEFAULT_FOLDERS)) {
      if (typeof saved?.[key] !== "string") continue;
      try {
        this.folders[key] = vaultFolder(saved[key]);
      } catch {
        new Notice(`证据板目录设置无效，已使用默认目录 ${DEFAULT_FOLDERS[key]}。`);
      }
    }
    this.registerView(VIEW_TYPE, (leaf) => new BoardView(leaf, this));
    this.registerView(GRAPH_VIEW, (leaf) => new BoardGraph(leaf, this));
    this.registerExtensions([EXTENSION], VIEW_TYPE);
    this.treeWrites = Promise.resolve();
    this.addRibbonIcon("layout-dashboard", "新建证据板", () => this.promptBoard());
    this.addRibbonIcon("circle-help", "证据板快速开始", () => this.showQuickStart());
    this.addCommand({ id: "new-board", name: "新建证据板", callback: () => this.promptBoard() });
    this.addCommand({ id: "quick-start", name: "快速开始", callback: () => this.showQuickStart() });
    this.addCommand({ id: "cross-board-graph", name: "打开跨板总图", callback: () => void this.openGraph().catch((cause) => new Notice(cause.message)) });
    const boardCommands = [
      ["new-note", "新建板上笔记", (view) => view.promptNote()],
      ["reference-note", "引用已有笔记", (view) => view.pickNote()],
      ["connect", "连接两张卡片", (view) => view.toggleRelation(), (view) => view.widgets.size >= 2],
      ["add-child-board", "添加子板", (view) => view.pickChild()],
      ["focus-scene", "切换场景聚焦", (view) => view.toggleFocus(), (view) => !!view.board.cards.length],
      ["check-scene", "打开结构检查", (view) => view.openCheck()],
      ["export-board-document", "导出证据板文档", (view) => view.openDocumentExport()],
    ];
    for (const [id, name, action, available] of boardCommands) {
      this.addCommand({ id, name, checkCallback: (checking) => {
        const view = this.app.workspace.activeLeaf?.view;
        if (!(view instanceof BoardView) || !view.board || (available && !available(view))) return false;
        if (!checking) action(view);
        return true;
      } });
    }
    this.addSettingTab(new BoardSettings(this.app, this));
    this.renameQueue = Promise.resolve();
    this.registerEvent(this.app.vault.on("rename", (file, oldPath) => {
      if (!(file instanceof TFolder) && !/\.(md|evidenceboard)$/iu.test(oldPath)) return;
      const folder = file instanceof TFolder;
      const newPath = file.path;
      this.renameQueue = this.renameQueue.then(() => this.updateNotePaths(oldPath, newPath, folder))
        .catch((cause) => new Notice(cause.message));
    }));
  }

  saveSettings() {
    const pending = this.settingsWrites.then(() => this.saveData({
      ...this.savedSettings, ...this.folders, firstBoardExampleShown: this.firstBoardExampleShown,
    }));
    this.settingsWrites = pending.catch(() => {});
    return pending;
  }

  boardFiles() { return this.app.vault.getFiles().filter((file) => file.extension === EXTENSION).sort((a, b) => a.path.localeCompare(b.path)); }

  async boardIndex() {
    const boards = await Promise.all(this.boardFiles().map(async (file) => {
      try { return [file.path, readBoard(await this.app.vault.cachedRead(file))]; }
      catch { return null; }
    }));
    return new Map(boards.filter(Boolean));
  }

  async openGraph() {
    const workspace = this.app.workspace;
    let leaf = workspace.getLeavesOfType(GRAPH_VIEW)[0];
    if (!leaf) {
      leaf = workspace.getLeaf("tab");
      await leaf.setViewState({ type: GRAPH_VIEW, active: true });
    }
    await workspace.revealLeaf(leaf);
    workspace.setActiveLeaf(leaf, { focus: true });
  }

  showQuickStart() {
    const view = this.app.workspace.activeLeaf?.view;
    if (view instanceof BoardView && view.board) { view.showKeys(); return; }
    const modal = new Modal(this.app);
    modal.setTitle("证据板 · 快速开始");
    this.renderGuide(modal.contentEl, modal);
    modal.open();
  }

  promptDocumentExport(file) {
    const modal = new Modal(this.app);
    modal.setTitle("导出证据板文档");
    const form = modal.contentEl.createEl("form", { cls: "eb-form" });
    form.createDiv({ cls: "eb-field-hint",
      text: "把当前整板、子板、关系理由和已保存的笔记正文写成一份文档。PDF 会嵌入库内图片。" });
    const label = form.createEl("label", { cls: "eb-field" });
    label.createSpan({ text: "文件格式" });
    const format = label.createEl("select", { cls: "dropdown" });
    format.createEl("option", { value: "pdf", text: "PDF（含图片）" });
    format.createEl("option", { value: "md", text: "Markdown（.md）" });
    format.createEl("option", { value: "txt", text: "纯文本（.txt，保留 Markdown 结构）" });
    format.value = "pdf";
    const status = form.createDiv({ cls: "eb-field-hint", attr: { role: "status" } });
    const actions = form.createDiv({ cls: "modal-button-container" });
    actions.createEl("button", { text: "关闭", attr: { type: "button" } }).addEventListener("click", () => modal.close());
    const submit = actions.createEl("button", { text: "导出", cls: "mod-cta", attr: { type: "submit" } });
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (submit.disabled) return;
      submit.disabled = true;
      format.disabled = true;
      const progress = (message) => { status.textContent = message; };
      try {
        const output = await this.exportDocument(file, format.value, form.ownerDocument, progress);
        status.textContent = `已保存到 ${output.path}`;
        if (output.extension === "md" || output.extension === "pdf") {
          modal.close();
          try {
            await this.app.workspace.getLeaf("tab").openFile(output, { active: true });
          } catch {
            new Notice(`文档已保存到 ${output.path}`);
          }
        }
      } catch (cause) {
        status.textContent = cause.message;
        submit.disabled = false;
        format.disabled = false;
      }
    });
    modal.open();
    format.focus();
  }

  async exportDocument(file, extension = "pdf", owner = globalThis.document, progress = () => {}) {
    progress("正在读取证据板及关联笔记…");
    const snapshot = await readDocumentBoard(this.app, file);
    let contents;
    if (extension === "pdf") {
      progress("正在处理正文和图片…");
      const html = await renderPdfDocument(this.app, snapshot, owner);
      progress("正在生成 PDF…");
      contents = await printPdf(html, owner);
    } else contents = boardDocument(this.app, snapshot);
    const folder = [this.folders.boards, "导出文档"].filter(Boolean).join("/");
    const title = filenameFor(Array.from(boardTitle(file.path)).slice(0, 54).join("").trimEnd());
    return this.createFile(folder, `${title} · 证据板文档`, extension, contents);
  }

  renderGuide(parent, modal) {
    guideContent(parent, modal && (() => { modal.close(); this.promptBoard(); }), () => {
      if (this.openingExample) return;
      void this.openReadingExample().then(() => modal?.close()).catch((cause) => new Notice(cause.message));
    });
  }

  openReadingExample() {
    if (!this.openingExample) {
      this.openingExample = this.installExample().then(async (example) => {
        const workspace = this.app.workspace;
        const leaf = workspace.getLeavesOfType(VIEW_TYPE).find((entry) => entry.view.boardFile === example) ?? workspace.getLeaf("tab");
        await leaf.openFile(example, { active: true });
      }).finally(() => { this.openingExample = null; });
    }
    return this.openingExample;
  }

  async installExample() {
    const vault = this.app.vault;
    const opened = boardFileAt(vault, EXAMPLE_PATH);
    if (opened) return opened;
    for (const [path, content] of readingExample()) {
      await this.ensureFolder(path.slice(0, path.lastIndexOf("/")));
      const existing = vault.getAbstractFileByPath(path);
      if (existing instanceof TFile) continue;
      if (existing) throw new Error(`无法创建示例文件，路径已被文件夹占用。 ${path}`);
      try {
        if (typeof content === "string") await vault.create(path, content);
        else await vault.createBinary(path, content);
      }
      catch (cause) { if (!(vault.getAbstractFileByPath(path) instanceof TFile)) throw cause; }
    }
    const example = boardFileAt(vault, EXAMPLE_PATH);
    if (!example) throw new Error("暂时无法打开阅读示例。");
    return example;
  }

  promptBoard() {
    let draft;
    const showExample = () => !this.firstBoardExampleShown &&
      !this.boardFiles().some((file) => !file.path.startsWith(`${EXAMPLE_ROOT}/`));
    new NameModal(this.app, "新建证据板", "证据板名称", async (name) => {
      if (draft?.name !== name) {
        const first = showExample();
        const file = await this.createFile(this.folders.boards, filenameFor(name), EXTENSION, serializeBoard(newBoard()));
        draft = { name, file, first };
      }
      await this.app.workspace.getLeaf("tab").openFile(draft.file, { active: true });
      if (draft.first && !this.firstBoardExampleShown && !this.openingFirstBoardExample) {
        this.openingFirstBoardExample = true;
        try {
          await this.openReadingExample();
          this.firstBoardExampleShown = true;
          await this.saveSettings().catch((cause) => new Notice(`阅读示例已打开。首次打开状态保存失败。 ${cause.message}`));
        } catch (cause) {
          new Notice(`空白证据板已创建。阅读示例打开失败。 ${cause.message}`);
        } finally {
          this.openingFirstBoardExample = false;
        }
      }
    }, { hint: showExample() ? "第一次创建后会打开阅读示例。刚创建的空白板会留在另一个标签页。" : undefined }).open();
  }

  async ensureFolder(folder) {
    const vault = this.app.vault;
    let prefix = "";
    for (const part of folder.split("/").filter(Boolean)) {
      prefix = prefix ? `${prefix}/${part}` : part;
      if (!vault.getAbstractFileByPath(prefix)) {
        try {
          await vault.createFolder(prefix);
        } catch (cause) {
          if (!(vault.getAbstractFileByPath(prefix) instanceof TFolder)) throw cause;
        }
      }
      if (!(vault.getAbstractFileByPath(prefix) instanceof TFolder)) throw new Error(`${prefix} 已被同名文件占用。`);
    }
    return prefix;
  }

  async createFile(folder, name, extension, contents) {
    const vault = this.app.vault;
    const prefix = await this.ensureFolder(folder);
    for (let suffix = 1; ; suffix++) {
      const base = suffix === 1 ? name : `${name}（${suffix}）`;
      const path = `${prefix ? `${prefix}/` : ""}${base}.${extension}`;
      if (await vault.adapter.exists(path)) continue;
      try {
        return await (typeof contents === "string" ? vault.create(path, contents) : vault.createBinary(path, contents));
      } catch (cause) {
        if (!await vault.adapter.exists(path)) throw cause;
      }
    }
  }

  changeBoard(file, edit) {
    return this.app.vault.process(file, (source) => {
      const board = readBoard(source);
      const before = serializeBoard(board);
      edit(board);
      const after = serializeBoard(board);
      return before === after ? source : after;
    });
  }

  async updateNotePaths(oldPath, newPath, folder) {
    const vault = this.app.vault;
    const matches = (path) => folder ? path.startsWith(`${oldPath}/`) : path === oldPath;
    for (const file of vault.getFiles()) {
      if (file.extension !== EXTENSION) continue;
      try {
        const existing = readBoard(await vault.cachedRead(file));
        if (!editableItems(existing).some((item) => matches(item.path))) continue;
        await this.changeBoard(file, (board) => {
          for (const item of editableItems(board)) {
            if (matches(item.path)) item.path = `${newPath}${item.path.slice(oldPath.length)}`;
          }
        });
      } catch (cause) {
        new Notice(`无法更新 ${file.path} 中的笔记路径。${cause.message}`);
      }
    }
  }
};
