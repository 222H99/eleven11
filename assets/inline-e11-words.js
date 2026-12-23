
window.__e11BootWords=function(){

/* v268r8 · 单词打卡：像素掌机 / 四六级 / TA 监督 */
(function () {
  "use strict";
  if (window.__e11WordsLoaded) return;
  window.__e11WordsLoaded = 1;

  var KEY = "e11.words.v1";
  var $ = function (id) { return document.getElementById(id); };
  var todayKey = function () {
    var d = new Date();
    return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
  };
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  var W = function (a) { return { w: a[0], p: a[1], d: a[2], e: a[3], t: a[4] }; };
  var CET4 = [
    ["abandon", "/əˈbændən/", "v. 放弃；抛弃", "They had to abandon the plan.", "他们不得不放弃这个计划。"],
    ["absorb", "/əbˈzɔːb/", "v. 吸收；理解", "Plants absorb water through their roots.", "植物通过根吸收水分。"],
    ["academic", "/ˌækəˈdemɪk/", "adj. 学术的；学业的", "She has a strong academic background.", "她有很强的学术背景。"],
    ["accelerate", "/əkˈseləreɪt/", "v. 加速；促进", "The car accelerated smoothly.", "汽车平稳地加速了。"],
    ["access", "/ˈækses/", "n./v. 进入；使用权", "Students have free access to the library.", "学生可以免费使用图书馆。"],
    ["accompany", "/əˈkʌmpəni/", "v. 陪伴；伴随", "I will accompany you to the station.", "我陪你去车站。"],
    ["accomplish", "/əˈkʌmplɪʃ/", "v. 完成；实现", "We accomplished the task on time.", "我们按时完成了任务。"],
    ["accurate", "/ˈækjərət/", "adj. 准确的；精确的", "Please give me an accurate answer.", "请给我一个准确的答案。"],
    ["acquire", "/əˈkwaɪə(r)/", "v. 获得；学到", "She acquired a new skill last year.", "她去年学会了一项新技能。"],
    ["adapt", "/əˈdæpt/", "v. 适应；改编", "It takes time to adapt to a new city.", "适应一座新城市需要时间。"],
    ["adequate", "/ˈædɪkwət/", "adj. 充足的；适当的", "Make sure you get adequate sleep.", "确保你有充足的睡眠。"],
    ["adjust", "/əˈdʒʌst/", "v. 调整；适应", "You can adjust the screen brightness.", "你可以调整屏幕亮度。"],
    ["admire", "/ədˈmaɪə(r)/", "v. 钦佩；欣赏", "I admire her courage.", "我钦佩她的勇气。"],
    ["adopt", "/əˈdɒpt/", "v. 采用；收养", "The school adopted a new teaching method.", "学校采用了一种新教学法。"],
    ["advance", "/ədˈvɑːns/", "v./n. 前进；进步", "Technology advances year by year.", "科技年年在进步。"],
    ["affect", "/əˈfekt/", "v. 影响", "The weather affects my mood.", "天气影响我的心情。"],
    ["afford", "/əˈfɔːd/", "v. 负担得起", "We cannot afford a new car.", "我们买不起新车。"],
    ["aggressive", "/əˈɡresɪv/", "adj. 好斗的；积极进取的", "He has an aggressive sales style.", "他的销售风格很有冲劲。"],
    ["alter", "/ˈɔːltə(r)/", "v. 改变；修改", "Nothing can alter the fact.", "没有什么能改变这个事实。"],
    ["alternative", "/ɔːlˈtɜːnətɪv/", "n./adj. 替代方案；可替代的", "We need an alternative plan.", "我们需要一个替代方案。"],
    ["ambition", "/æmˈbɪʃn/", "n. 雄心；抱负", "Her ambition is to become a doctor.", "她的抱负是成为医生。"],
    ["analyze", "/ˈænəlaɪz/", "v. 分析", "Let us analyze the problem together.", "我们一起分析这个问题。"],
    ["announce", "/əˈnaʊns/", "v. 宣布；公布", "They announced the results yesterday.", "他们昨天公布了结果。"],
    ["annual", "/ˈænjuəl/", "adj. 每年的；年度的", "The annual meeting is in May.", "年度会议在五月举行。"],
    ["anxious", "/ˈæŋkʃəs/", "adj. 焦虑的；渴望的", "She felt anxious before the exam.", "考试前她感到焦虑。"],
    ["apparent", "/əˈpærənt/", "adj. 明显的；表面上的", "It was apparent that he was tired.", "很明显他累了。"],
    ["appeal", "/əˈpiːl/", "v./n. 呼吁；吸引力", "The idea appeals to young people.", "这个想法吸引年轻人。"],
    ["appreciate", "/əˈpriːʃieɪt/", "v. 感激；欣赏", "I really appreciate your help.", "我非常感激你的帮助。"],
    ["approach", "/əˈprəʊtʃ/", "n./v. 方法；接近", "We need a new approach.", "我们需要一种新方法。"],
    ["appropriate", "/əˈprəʊpriət/", "adj. 合适的；恰当的", "Wear appropriate clothes for the weather.", "穿适合天气的衣服。"],
    ["approve", "/əˈpruːv/", "v. 批准；赞成", "The manager approved my request.", "经理批准了我的请求。"],
    ["arise", "/əˈraɪz/", "v. 出现；产生", "Problems arise when we ignore details.", "忽视细节就会产生问题。"],
    ["arrange", "/əˈreɪndʒ/", "v. 安排；整理", "I will arrange the meeting for Friday.", "我会把会议安排在周五。"],
    ["artificial", "/ˌɑːtɪˈfɪʃl/", "adj. 人工的；人造的", "Artificial light filled the room.", "人造光照亮了房间。"],
    ["assess", "/əˈses/", "v. 评估；评价", "Teachers assess students' progress.", "老师评估学生的进步。"],
    ["assign", "/əˈsaɪn/", "v. 分配；指派", "The teacher assigned us a project.", "老师给我们布置了一个项目。"],
    ["assist", "/əˈsɪst/", "v. 帮助；协助", "Can you assist me with this box?", "你能帮我搬这个箱子吗？"],
    ["associate", "/əˈsəʊʃieɪt/", "v. 联想；联系", "We associate blue with calm.", "我们把蓝色和宁静联系在一起。"],
    ["assume", "/əˈsjuːm/", "v. 假设；承担", "Do not assume that everyone agrees.", "不要假设每个人都同意。"],
    ["attach", "/əˈtætʃ/", "v. 附上；系上", "Please attach the file to the email.", "请把文件附在邮件里。"],
    ["attempt", "/əˈtempt/", "v./n. 尝试；努力", "She made an attempt to climb the wall.", "她尝试爬那面墙。"],
    ["attitude", "/ˈætɪtjuːd/", "n. 态度；看法", "A positive attitude helps a lot.", "积极的态度很有帮助。"],
    ["attract", "/əˈtrækt/", "v. 吸引", "The exhibition attracted many visitors.", "展览吸引了很多参观者。"],
    ["authority", "/ɔːˈθɒrəti/", "n. 权威；当局", "The local authority approved the plan.", "当地政府批准了该计划。"],
    ["available", "/əˈveɪləbl/", "adj. 可获得的；有空的", "Is this room available tonight?", "今晚这个房间有空吗？"],
    ["avoid", "/əˈvɔɪd/", "v. 避免；躲开", "Try to avoid making the same mistake.", "尽量避免犯同样的错误。"],
    ["aware", "/əˈweə(r)/", "adj. 意识到的；知道的", "Are you aware of the risk?", "你意识到风险了吗？"],
    ["balance", "/ˈbæləns/", "n./v. 平衡；余额", "It is hard to balance work and life.", "平衡工作和生活很难。"],
    ["bargain", "/ˈbɑːɡən/", "n./v. 便宜货；讨价还价", "This coat was a real bargain.", "这件外套真便宜。"],
    ["barrier", "/ˈbæriə(r)/", "n. 障碍；屏障", "Language can be a barrier.", "语言可能成为障碍。"],
    ["benefit", "/ˈbenɪfɪt/", "n./v. 益处；受益", "Exercise benefits your health.", "运动有益健康。"],
    ["blame", "/bleɪm/", "v./n. 责备；责任", "Do not blame yourself for everything.", "不要什么事都怪自己。"],
    ["boost", "/buːst/", "v./n. 促进；提高", "The news boosted our confidence.", "这个消息增强了我们的信心。"],
    ["brief", "/briːf/", "adj. 简短的；短暂的", "He gave a brief introduction.", "他做了简短的介绍。"],
    ["broad", "/brɔːd/", "adj. 广阔的；广泛的", "She has broad interests.", "她兴趣广泛。"],
    ["budget", "/ˈbʌdʒɪt/", "n. 预算", "We need to stay within budget.", "我们需要控制在预算内。"],
    ["calculate", "/ˈkælkjuleɪt/", "v. 计算；估计", "Please calculate the total cost.", "请计算总费用。"],
    ["campaign", "/kæmˈpeɪn/", "n. 活动；运动", "They started a reading campaign.", "他们发起了一场阅读活动。"],
    ["cancel", "/ˈkænsl/", "v. 取消", "The flight was canceled.", "航班取消了。"],
    ["candidate", "/ˈkændɪdət/", "n. 候选人；应试者", "She is a candidate for the job.", "她是这份工作的候选人。"],
    ["capable", "/ˈkeɪpəbl/", "adj. 有能力的；能干的", "He is capable of doing better.", "他有能力做得更好。"],
    ["capture", "/ˈkæptʃə(r)/", "v. 捕捉；记录", "The photo captures a happy moment.", "这张照片记录了一个快乐时刻。"],
    ["career", "/kəˈrɪə(r)/", "n. 职业；事业", "She built a career in design.", "她在设计领域建立了事业。"],
    ["casual", "/ˈkæʒuəl/", "adj. 随意的；休闲的", "We had a casual dinner.", "我们吃了一顿便饭。"],
    ["challenge", "/ˈtʃælɪndʒ/", "n./v. 挑战；质疑", "Learning a language is a challenge.", "学一门语言是个挑战。"],
    ["character", "/ˈkærəktə(r)/", "n. 性格；角色；字符", "He has a gentle character.", "他性格温和。"],
    ["claim", "/kleɪm/", "v./n. 声称；索赔", "She claims to know the answer.", "她声称知道答案。"],
    ["classify", "/ˈklæsɪfaɪ/", "v. 分类；归类", "We classify books by topic.", "我们按主题给书分类。"],
    ["climate", "/ˈklaɪmət/", "n. 气候；氛围", "The climate here is mild.", "这里气候温和。"],
    ["combine", "/kəmˈbaɪn/", "v. 结合；合并", "Combine the two lists into one.", "把两个清单合并成一个。"],
    ["comment", "/ˈkɒment/", "n./v. 评论", "He left a kind comment.", "他留下了一条友善的评论。"],
    ["commit", "/kəˈmɪt/", "v. 承诺；犯错", "She committed to the plan.", "她承诺执行这个计划。"],
    ["communicate", "/kəˈmjuːnɪkeɪt/", "v. 交流；沟通", "We communicate by messages.", "我们通过消息沟通。"],
    ["compare", "/kəmˈpeə(r)/", "v. 比较；对比", "Compare the two answers carefully.", "仔细比较这两个答案。"],
    ["compete", "/kəmˈpiːt/", "v. 竞争；比赛", "They compete for the same prize.", "他们争夺同一个奖项。"],
    ["complain", "/kəmˈpleɪn/", "v. 抱怨；投诉", "He complained about the noise.", "他抱怨噪音。"],
    ["complex", "/ˈkɒmpleks/", "adj. 复杂的", "This is a complex problem.", "这是一个复杂的问题。"],
    ["concentrate", "/ˈkɒnsntreɪt/", "v. 集中；专注", "I cannot concentrate with music on.", "开着音乐我无法集中注意力。"],
    ["conclude", "/kənˈkluːd/", "v. 得出结论；结束", "We concluded that it was safe.", "我们得出结论：这是安全的。"],
    ["conduct", "/kənˈdʌkt/", "v. 进行；引导", "They conducted a survey.", "他们进行了一项调查。"],
    ["confidence", "/ˈkɒnfɪdəns/", "n. 信心；信任", "Practice builds confidence.", "练习建立信心。"],
    ["confirm", "/kənˈfɜːm/", "v. 确认；证实", "Please confirm your booking.", "请确认你的预订。"],
    ["conflict", "/ˈkɒnflɪkt/", "n./v. 冲突；矛盾", "The two ideas conflict.", "这两个想法相互矛盾。"],
    ["confuse", "/kənˈfjuːz/", "v. 使困惑；混淆", "Do not confuse the two words.", "不要把这两个词混淆。"],
    ["connect", "/kəˈnekt/", "v. 连接；联系", "Connect the phone to the Wi-Fi.", "把手机连上 Wi-Fi。"],
    ["conscious", "/ˈkɒnʃəs/", "adj. 有意识的；清醒的", "She was conscious of the danger.", "她意识到了危险。"],
    ["consequence", "/ˈkɒnsɪkwəns/", "n. 结果；后果", "Every choice has consequences.", "每个选择都有后果。"],
    ["consider", "/kənˈsɪdə(r)/", "v. 考虑；认为", "Please consider my suggestion.", "请考虑我的建议。"],
    ["consist", "/kənˈsɪst/", "v. 组成；在于", "The team consists of five people.", "团队由五个人组成。"],
    ["constant", "/ˈkɒnstənt/", "adj. 持续的；不变的", "The constant noise annoyed him.", "持续的噪音让他烦躁。"],
    ["construct", "/kənˈstrʌkt/", "v. 建造；构建", "They constructed a new bridge.", "他们建了一座新桥。"],
    ["consume", "/kənˈsjuːm/", "v. 消耗；消费", "This machine consumes little power.", "这台机器耗电很少。"],
    ["contain", "/kənˈteɪn/", "v. 包含；容纳", "The box contains old photos.", "盒子里装着旧照片。"],
    ["contribute", "/kənˈtrɪbjuːt/", "v. 贡献；促成", "Everyone can contribute an idea.", "每个人都可以贡献一个想法。"],
    ["convenient", "/kənˈviːniənt/", "adj. 方便的", "Is Friday convenient for you?", "周五你方便吗？"],
    ["convince", "/kənˈvɪns/", "v. 说服；使信服", "He convinced me to try again.", "他说服我再试一次。"],
    ["cooperate", "/kəʊˈɒpəreɪt/", "v. 合作；配合", "The two teams cooperated well.", "两个团队合作得很好。"],
    ["cope", "/kəʊp/", "v. 应对；处理", "She copes well with pressure.", "她很能应对压力。"],
    ["criticize", "/ˈkrɪtɪsaɪz/", "v. 批评；指责", "Do not criticize without listening.", "不要没听就批评。"],
    ["crucial", "/ˈkruːʃl/", "adj. 关键的；至关重要的", "Sleep is crucial for health.", "睡眠对健康至关重要。"],
    ["curious", "/ˈkjʊəriəs/", "adj. 好奇的", "Children are curious about everything.", "孩子对一切都好奇。"],
    ["current", "/ˈkʌrənt/", "adj. 当前的；流动的", "What is your current address?", "你现在的地址是什么？"],
    ["damage", "/ˈdæmɪdʒ/", "n./v. 损害；破坏", "The storm damaged the roof.", "暴风雨损坏了屋顶。"],
    ["debate", "/dɪˈbeɪt/", "n./v. 辩论；讨论", "They debated the topic for hours.", "他们就这个话题辩论了几个小时。"],
    ["decade", "/ˈdekeɪd/", "n. 十年", "The city changed over a decade.", "这座城市十年间变了。"],
    ["decline", "/dɪˈklaɪn/", "v./n. 下降；拒绝", "Sales declined last month.", "上个月销量下降了。"],
    ["decorate", "/ˈdekəreɪt/", "v. 装饰；布置", "We decorated the room with lights.", "我们用灯装饰房间。"],
    ["define", "/dɪˈfaɪn/", "v. 定义；界定", "How do you define success?", "你如何定义成功？"],
    ["deliver", "/dɪˈlɪvə(r)/", "v. 递送；发表", "The package will be delivered today.", "包裹今天会送到。"],
    ["demand", "/dɪˈmɑːnd/", "n./v. 要求；需求", "The demand for tickets is high.", "门票需求很高。"],
    ["demonstrate", "/ˈdemənstreɪt/", "v. 证明；演示", "Let me demonstrate how it works.", "让我演示一下它怎么用。"],
    ["deny", "/dɪˈnaɪ/", "v. 否认；拒绝", "He denied breaking the window.", "他否认打破了窗户。"],
    ["depend", "/dɪˈpend/", "v. 依靠；取决于", "It depends on the weather.", "这取决于天气。"],
    ["describe", "/dɪˈskraɪb/", "v. 描述；形容", "Can you describe the man?", "你能描述一下那个人吗？"],
    ["deserve", "/dɪˈzɜːv/", "v. 值得；应得", "You deserve a break.", "你该休息一下。"],
    ["design", "/dɪˈzaɪn/", "n./v. 设计", "She designs simple clothes.", "她设计简约的衣服。"],
    ["desire", "/dɪˈzaɪə(r)/", "n./v. 渴望；欲望", "He has a desire to travel.", "他渴望旅行。"],
    ["destroy", "/dɪˈstrɔɪ/", "v. 破坏；摧毁", "The fire destroyed the house.", "大火摧毁了房子。"],
    ["detail", "/ˈdiːteɪl/", "n. 细节", "Please explain it in detail.", "请详细解释。"],
    ["detect", "/dɪˈtekt/", "v. 察觉；检测", "The device detects smoke.", "这个装置能检测烟雾。"],
    ["determine", "/dɪˈtɜːmɪn/", "v. 决定；确定", "The result will determine our next step.", "结果将决定我们的下一步。"],
    ["develop", "/dɪˈveləp/", "v. 发展；开发", "They developed a new app.", "他们开发了一个新应用。"],
    ["device", "/dɪˈvaɪs/", "n. 设备；装置", "This device saves energy.", "这个设备很省电。"],
    ["devote", "/dɪˈvəʊt/", "v. 奉献；致力于", "She devotes time to volunteering.", "她把时间投入志愿服务。"],
    ["differ", "/ˈdɪfə(r)/", "v. 不同；相异", "Opinions differ on this issue.", "在这个问题上意见不同。"],
    ["digital", "/ˈdɪdʒɪtl/", "adj. 数字的；数码的", "We live in a digital age.", "我们生活在数字时代。"],
    ["disappear", "/ˌdɪsəˈpɪə(r)/", "v. 消失；不见", "The sun disappeared behind clouds.", "太阳消失在云后。"],
    ["disaster", "/dɪˈzɑːstə(r)/", "n. 灾难；灾祸", "The flood was a disaster.", "洪水是一场灾难。"],
    ["discipline", "/ˈdɪsəplɪn/", "n. 纪律；学科", "Dance requires great discipline.", "跳舞需要很强的自律。"],
    ["discover", "/dɪˈskʌvə(r)/", "v. 发现；发觉", "She discovered a new cafe.", "她发现了一家新咖啡馆。"],
    ["discuss", "/dɪˈskʌs/", "v. 讨论；商量", "Let us discuss it tomorrow.", "我们明天讨论吧。"],
    ["disease", "/dɪˈziːz/", "n. 疾病", "The disease spreads quickly.", "这种疾病传播很快。"],
    ["display", "/dɪˈspleɪ/", "v./n. 展示；显示", "The screen displays the time.", "屏幕显示时间。"],
    ["distance", "/ˈdɪstəns/", "n. 距离；远方", "The distance is about ten kilometers.", "距离大约十公里。"],
    ["distinguish", "/dɪˈstɪŋɡwɪʃ/", "v. 区分；辨别", "Can you distinguish the two sounds?", "你能区分这两个声音吗？"],
    ["distribute", "/dɪˈstrɪbjuːt/", "v. 分发；分布", "They distributed food to families.", "他们给家庭分发食物。"],
    ["disturb", "/dɪˈstɜːb/", "v. 打扰；妨碍", "Do not disturb the sleeping baby.", "不要打扰睡着的宝宝。"],
    ["divide", "/dɪˈvaɪd/", "v. 分开；划分", "Divide the class into groups.", "把班级分成小组。"],
    ["domestic", "/dəˈmestɪk/", "adj. 国内的；家庭的", "They fly domestic routes.", "他们飞国内航线。"],
    ["dominate", "/ˈdɒmɪneɪt/", "v. 支配；占主导", "One team dominated the game.", "一支球队主导了比赛。"],
    ["doubt", "/daʊt/", "n./v. 怀疑；疑问", "I doubt he will come.", "我怀疑他不会来。"],
    ["dramatic", "/drəˈmætɪk/", "adj. 戏剧性的；巨大的", "There was a dramatic change.", "发生了巨大的变化。"],
    ["eager", "/ˈiːɡə(r)/", "adj. 渴望的；热切的", "She is eager to learn.", "她渴望学习。"],
    ["earn", "/ɜːn/", "v. 赚得；赢得", "He earns a living by writing.", "他靠写作谋生。"],
    ["economy", "/ɪˈkɒnəmi/", "n. 经济；节约", "The economy is growing slowly.", "经济正在缓慢增长。"],
    ["educate", "/ˈedʒukeɪt/", "v. 教育；培养", "Schools educate future citizens.", "学校培养未来的公民。"],
    ["efficient", "/ɪˈfɪʃnt/", "adj. 高效的；有效率的", "This is a more efficient way.", "这是一种更高效的方法。"],
    ["effort", "/ˈefət/", "n. 努力；尝试", "Success takes time and effort.", "成功需要时间和努力。"],
    ["elect", "/ɪˈlekt/", "v. 选举；选择", "They elected a new leader.", "他们选出了新领导。"],
    ["element", "/ˈelɪmənt/", "n. 元素；要素", "Trust is a key element.", "信任是关键要素。"],
    ["eliminate", "/ɪˈlɪmɪneɪt/", "v. 消除；淘汰", "We must eliminate waste.", "我们必须杜绝浪费。"],
    ["emerge", "/ɪˈmɜːdʒ/", "v. 出现；浮现", "A new idea emerged.", "一个新想法出现了。"],
    ["emphasize", "/ˈemfəsaɪz/", "v. 强调；着重", "He emphasized the importance of rest.", "他强调了休息的重要性。"],
    ["employ", "/ɪmˈplɔɪ/", "v. 雇用；使用", "The company employs 200 people.", "这家公司雇用了 200 人。"],
    ["enable", "/ɪˈneɪbl/", "v. 使能够；启用", "This button enables dark mode.", "这个按钮启用深色模式。"],
    ["encounter", "/ɪnˈkaʊntə(r)/", "v./n. 遇到；遭遇", "We encountered a small problem.", "我们遇到了一个小问题。"],
    ["encourage", "/ɪnˈkʌrɪdʒ/", "v. 鼓励；促进", "She encouraged me to try.", "她鼓励我试一试。"],
    ["energy", "/ˈenədʒi/", "n. 能量；精力", "I have no energy today.", "我今天没精力。"],
    ["engage", "/ɪnˈɡeɪdʒ/", "v. 参与；吸引", "Students engage in group work.", "学生参与小组活动。"],
    ["enhance", "/ɪnˈhɑːns/", "v. 提高；增强", "Music can enhance your mood.", "音乐能改善心情。"],
    ["enormous", "/ɪˈnɔːməs/", "adj. 巨大的；庞大的", "The project took enormous effort.", "这个项目花费了巨大努力。"],
    ["ensure", "/ɪnˈʃʊə(r)/", "v. 确保；保证", "Please ensure the door is locked.", "请确保门锁好了。"],
    ["entire", "/ɪnˈtaɪə(r)/", "adj. 全部的；整个的", "She read the entire book.", "她读完了整本书。"],
    ["environment", "/ɪnˈvaɪrənmənt/", "n. 环境；周围", "We should protect the environment.", "我们应该保护环境。"],
    ["equal", "/ˈiːkwəl/", "adj./v. 平等的；等于", "Everyone gets an equal chance.", "每个人都有平等的机会。"],
    ["equipment", "/ɪˈkwɪpmənt/", "n. 设备；器材", "The gym has new equipment.", "健身房有新设备。"],
    ["escape", "/ɪˈskeɪp/", "v./n. 逃跑；逃避", "The cat escaped through the window.", "猫从窗户逃走了。"],
    ["essential", "/ɪˈsenʃl/", "adj. 必要的；本质的", "Water is essential for life.", "水对生命必不可少。"],
    ["establish", "/ɪˈstæblɪʃ/", "v. 建立；确立", "They established a new rule.", "他们制定了一条新规则。"],
    ["estimate", "/ˈestɪmeɪt/", "v./n. 估计；估算", "We estimate the trip will take two hours.", "我们估计行程需要两小时。"],
    ["evaluate", "/ɪˈvæljueɪt/", "v. 评价；评估", "We need to evaluate the results.", "我们需要评估结果。"],
    ["eventually", "/ɪˈventʃuəli/", "adv. 最终；终于", "Eventually, everything worked out.", "最终一切都解决了。"],
    ["evidence", "/ˈevɪdəns/", "n. 证据；迹象", "There is no evidence for that.", "那没有证据。"],
    ["evolve", "/ɪˈvɒlv/", "v. 进化；逐渐发展", "The idea evolved over time.", "这个想法逐渐发展。"],
    ["exact", "/ɪɡˈzækt/", "adj. 精确的；确切的", "What is the exact time?", "确切时间是什么？"],
    ["examine", "/ɪɡˈzæmɪn/", "v. 检查；审查", "The doctor examined her carefully.", "医生仔细检查了她。"],
    ["exceed", "/ɪkˈsiːd/", "v. 超过；超越", "Do not exceed the speed limit.", "不要超速。"],
    ["exchange", "/ɪksˈtʃeɪndʒ/", "n./v. 交换；交流", "We exchanged phone numbers.", "我们交换了电话号码。"],
    ["exist", "/ɪɡˈzɪst/", "v. 存在；生存", "Does life exist on other planets?", "其他星球上有生命吗？"],
    ["expand", "/ɪkˈspænd/", "v. 扩大；扩展", "The company plans to expand.", "公司计划扩张。"],
    ["expect", "/ɪkˈspekt/", "v. 期待；预料", "I expect to finish by Friday.", "我预计周五前完成。"],
    ["expense", "/ɪkˈspens/", "n. 费用；开支", "Travel expenses are rising.", "旅行费用在上涨。"],
    ["experience", "/ɪkˈspɪəriəns/", "n./v. 经验；经历", "She has years of experience.", "她有多年经验。"],
    ["experiment", "/ɪkˈsperɪmənt/", "n./v. 实验；尝试", "They did a simple experiment.", "他们做了一个简单实验。"],
    ["expert", "/ˈekspɜːt/", "n./adj. 专家；熟练的", "He is an expert in design.", "他是设计专家。"],
    ["explain", "/ɪkˈspleɪn/", "v. 解释；说明", "Can you explain this rule?", "你能解释这条规则吗？"],
    ["explore", "/ɪkˈsplɔː(r)/", "v. 探索；探究", "We explored the old town.", "我们探索了老城。"],
    ["express", "/ɪkˈspres/", "v./adj. 表达；快速的", "She expressed her thanks.", "她表达了感谢。"],
    ["extend", "/ɪkˈstend/", "v. 延伸；延长", "They extended the deadline.", "他们延长了截止日期。"],
    ["external", "/ɪkˈstɜːnl/", "adj. 外部的；外来的", "External noise affects sleep.", "外部噪音影响睡眠。"],
    ["extreme", "/ɪkˈstriːm/", "adj./n. 极端的；极端", "Avoid extreme temperatures.", "避免极端温度。"],
    ["facility", "/fəˈsɪləti/", "n. 设施；便利", "The hotel has sports facilities.", "酒店有运动设施。"],
    ["factor", "/ˈfæktə(r)/", "n. 因素；要素", "Cost is an important factor.", "成本是一个重要因素。"],
    ["familiar", "/fəˈmɪliə(r)/", "adj. 熟悉的；常见的", "The street looks familiar.", "这条街看起来很熟悉。"],
    ["fashion", "/ˈfæʃn/", "n. 时尚；方式", "She works in fashion.", "她从事时尚行业。"],
    ["feature", "/ˈfiːtʃə(r)/", "n./v. 特征；以…为特色", "The app has a new feature.", "这个应用有新功能。"],
    ["figure", "/ˈfɪɡə(r)/", "n./v. 数字；人物；认为", "The figures are not final.", "这些数字还不是最终版。"],
    ["finance", "/ˈfaɪnæns/", "n./v. 金融；资助", "He works in finance.", "他在金融行业工作。"],
    ["flexible", "/ˈfleksəbl/", "adj. 灵活的；可弯曲的", "My schedule is flexible.", "我的日程很灵活。"],
    ["focus", "/ˈfəʊkəs/", "v./n. 集中；焦点", "Focus on one task at a time.", "一次专注一件事。"],
    ["forbid", "/fəˈbɪd/", "v. 禁止；不许", "The rules forbid smoking here.", "规定禁止在这里吸烟。"],
    ["force", "/fɔːs/", "n./v. 力量；强迫", "Do not force yourself to stay awake.", "不要强迫自己熬夜。"],
    ["forecast", "/ˈfɔːkɑːst/", "n./v. 预报；预测", "The forecast says rain tomorrow.", "预报说明天有雨。"],
    ["formal", "/ˈfɔːml/", "adj. 正式的；正规的", "Wear formal clothes to the interview.", "面试穿正式服装。"],
    ["former", "/ˈfɔːmə(r)/", "adj. 以前的；前者的", "She is a former teacher.", "她以前是老师。"],
    ["fortune", "/ˈfɔːtʃuːn/", "n. 财富；运气", "He made a fortune in business.", "他做生意发了财。"],
    ["forward", "/ˈfɔːwəd/", "adv./adj. 向前；前面的", "I look forward to your reply.", "期待你的回复。"],
    ["frame", "/freɪm/", "n./v. 框架；给…装框", "The photo is in a wooden frame.", "照片装在木框里。"],
    ["frequent", "/ˈfriːkwənt/", "adj. 频繁的；经常的", "He is a frequent visitor.", "他是常客。"],
    ["fresh", "/freʃ/", "adj. 新鲜的；清新的", "Let us get some fresh air.", "我们去呼吸点新鲜空气。"],
    ["fuel", "/ˈfjuːəl/", "n./v. 燃料；助长", "The car needs fuel.", "汽车需要燃料。"],
    ["function", "/ˈfʌŋkʃn/", "n./v. 功能；运转", "This button has two functions.", "这个按钮有两个功能。"],
    ["fund", "/fʌnd/", "n./v. 基金；资助", "They set up a research fund.", "他们设立了研究基金。"],
    ["gain", "/ɡeɪn/", "v./n. 获得；增加", "She gained confidence from practice.", "她从练习中获得信心。"],
    ["gather", "/ˈɡæðə(r)/", "v. 聚集；收集", "We gathered around the table.", "我们围在桌边。"],
    ["general", "/ˈdʒenrəl/", "adj. 一般的；总体的", "In general, I agree with you.", "总的来说，我同意你。"],
    ["generate", "/ˈdʒenəreɪt/", "v. 产生；生成", "The machine generates electricity.", "这台机器发电。"],
    ["generous", "/ˈdʒenərəs/", "adj. 慷慨的；大方的", "She is generous with her time.", "她很舍得花时间帮人。"],
    ["genuine", "/ˈdʒenjuɪn/", "adj. 真正的；真诚的", "He showed genuine interest.", "他表现出真正的兴趣。"],
    ["govern", "/ˈɡʌvn/", "v. 统治；管理", "Rules govern the game.", "规则管理比赛。"],
    ["grab", "/ɡræb/", "v. 抓住；抢先", "Grab a seat before it fills up.", "趁没满赶紧找座位。"],
    ["grade", "/ɡreɪd/", "n./v. 等级；评分", "She got a good grade.", "她得了好成绩。"],
    ["grant", "/ɡrɑːnt/", "v./n. 授予；补助金", "They granted him permission.", "他们批准了他。"],
    ["grasp", "/ɡrɑːsp/", "v./n. 抓住；理解", "I finally grasped the idea.", "我终于理解了这个想法。"],
    ["guarantee", "/ˌɡærənˈtiː/", "v./n. 保证；担保", "Hard work does not guarantee success.", "努力不保证成功。"],
    ["guard", "/ɡɑːd/", "v./n. 守卫；防护", "Guard your privacy online.", "在线保护你的隐私。"],
    ["handle", "/ˈhændl/", "v./n. 处理；把手", "She handled the problem calmly.", "她冷静地处理了问题。"],
    ["harm", "/hɑːm/", "n./v. 伤害；损害", "Too much sun can harm your skin.", "晒太多会伤皮肤。"],
    ["hesitate", "/ˈhezɪteɪt/", "v. 犹豫；迟疑", "Do not hesitate to ask.", "有问题别犹豫，尽管问。"],
    ["highlight", "/ˈhaɪlaɪt/", "v./n. 突出；亮点", "The report highlights the risk.", "报告强调了风险。"],
    ["honest", "/ˈɒnɪst/", "adj. 诚实的；坦率的", "Be honest with yourself.", "对自己诚实一点。"],
    ["identify", "/aɪˈdentɪfaɪ/", "v. 识别；确认", "Can you identify the problem?", "你能找出问题吗？"],
    ["ignore", "/ɪɡˈnɔː(r)/", "v. 忽视；不理会", "Do not ignore the warning.", "不要忽视警告。"],
    ["illustrate", "/ˈɪləstreɪt/", "v. 说明；举例", "Let me illustrate with an example.", "我举个例子说明。"],
    ["imagine", "/ɪˈmædʒɪn/", "v. 想象；设想", "Imagine a quiet morning.", "想象一个安静的早晨。"],
    ["imitate", "/ˈɪmɪteɪt/", "v. 模仿；仿效", "Children imitate what they see.", "孩子会模仿看到的东西。"],
    ["impact", "/ˈɪmpækt/", "n./v. 影响；冲击", "The decision had a big impact.", "这个决定影响很大。"],
    ["imply", "/ɪmˈplaɪ/", "v. 暗示；意味着", "Silence does not imply agreement.", "沉默不意味着同意。"],
    ["impress", "/ɪmˈpres/", "v. 给…留下深刻印象", "Her speech impressed everyone.", "她的演讲给所有人留下深刻印象。"],
    ["improve", "/ɪmˈpruːv/", "v. 改进；提高", "Practice improves your writing.", "练习能提高写作。"],
    ["include", "/ɪnˈkluːd/", "v. 包括；包含", "The price includes breakfast.", "价格包含早餐。"],
    ["income", "/ˈɪnkʌm/", "n. 收入；所得", "She has a steady income.", "她有稳定收入。"],
    ["increase", "/ɪnˈkriːs/", "v./n. 增加；增长", "Prices increased again.", "价格又上涨了。"],
    ["indicate", "/ˈɪndɪkeɪt/", "v. 表明；指示", "The sign indicates the exit.", "标志指示出口。"],
    ["individual", "/ˌɪndɪˈvɪdʒuəl/", "adj./n. 个人的；个体", "Each individual has a voice.", "每个人都有发言权。"],
    ["industry", "/ˈɪndəstri/", "n. 工业；行业", "The music industry is changing.", "音乐行业在变化。"],
    ["influence", "/ˈɪnfluəns/", "n./v. 影响；影响力", "Friends influence our choices.", "朋友影响我们的选择。"],
    ["inform", "/ɪnˈfɔːm/", "v. 通知；告知", "Please inform me of any changes.", "有任何变化请通知我。"],
    ["initial", "/ɪˈnɪʃl/", "adj. 最初的；开始的", "My initial reaction was surprise.", "我最初的反应是惊讶。"],
    ["injury", "/ˈɪndʒəri/", "n. 伤害；损伤", "He recovered from a knee injury.", "他从膝伤中恢复了。"],
    ["inner", "/ˈɪnə(r)/", "adj. 内部的；内心的", "She found inner peace.", "她找到了内心的平静。"],
    ["innocent", "/ˈɪnəsnt/", "adj. 无辜的；天真的", "He was innocent of the crime.", "他没有犯这个罪。"],
    ["insist", "/ɪnˈsɪst/", "v. 坚持；坚决要求", "She insisted on paying.", "她坚持要付钱。"],
    ["inspire", "/ɪnˈspaɪə(r)/", "v. 激励；启发", "The story inspired many people.", "这个故事激励了很多人。"],
    ["install", "/ɪnˈstɔːl/", "v. 安装；设置", "Install the app on your phone.", "在手机上安装这个应用。"],
    ["instance", "/ˈɪnstəns/", "n. 例子；实例", "For instance, take this case.", "例如这个案例。"],
    ["intend", "/ɪnˈtend/", "v. 打算；意图", "I intend to finish today.", "我打算今天完成。"],
    ["interview", "/ˈɪntəvjuː/", "n./v. 面试；采访", "She has an interview tomorrow.", "她明天有面试。"],
    ["introduce", "/ˌɪntrəˈdjuːs/", "v. 介绍；引入", "Let me introduce my friend.", "让我介绍我的朋友。"],
    ["invest", "/ɪnˈvest/", "v. 投资；投入", "They invest in new technology.", "他们投资新技术。"],
    ["involve", "/ɪnˈvɒlv/", "v. 涉及；使参与", "The job involves a lot of travel.", "这份工作经常出差。"],
    ["issue", "/ˈɪʃuː/", "n./v. 问题；发行", "We discussed the issue calmly.", "我们冷静讨论了这个问题。"],
    ["judge", "/dʒʌdʒ/", "v./n. 判断；法官", "Do not judge too quickly.", "不要急着下判断。"],
    ["justify", "/ˈdʒʌstɪfaɪ/", "v. 证明…正当；辩护", "Nothing can justify cheating.", "没有什么能为作弊辩护。"],
    ["label", "/ˈleɪbl/", "n./v. 标签；贴标签", "Read the label before use.", "使用前读标签。"],
    ["labor", "/ˈleɪbə(r)/", "n./v. 劳动；努力工作", "The work requires skilled labor.", "这项工作需要熟练劳动力。"],
    ["lack", "/læk/", "n./v. 缺乏；缺少", "He lacks confidence in speaking.", "他说话缺乏自信。"],
    ["launch", "/lɔːntʃ/", "v./n. 发射；推出", "They launched a new product.", "他们推出了一款新产品。"],
    ["layer", "/ˈleɪə(r)/", "n. 层；层次", "The cake has three layers.", "蛋糕有三层。"],
    ["leak", "/liːk/", "v./n. 泄漏；泄露", "The roof leaks when it rains.", "下雨时屋顶漏水。"],
    ["lean", "/liːn/", "v./adj. 倾斜；瘦的", "Lean against the wall.", "靠在墙上。"],
    ["legal", "/ˈliːɡl/", "adj. 法律的；合法的", "Get legal advice first.", "先咨询法律意见。"],
    ["limit", "/ˈlɪmɪt/", "n./v. 限制；界限", "Limit your screen time.", "限制屏幕时间。"],
    ["link", "/lɪŋk/", "n./v. 联系；链接", "Click the link to open it.", "点击链接打开。"],
    ["locate", "/ləʊˈkeɪt/", "v. 定位；找到", "Can you locate the nearest station?", "你能找到最近的车站吗？"],
    ["maintain", "/meɪnˈteɪn/", "v. 维持；保养", "Maintain a healthy routine.", "保持健康的作息。"],
    ["major", "/ˈmeɪdʒə(r)/", "adj./n. 主要的；专业", "This is a major change.", "这是一个重大变化。"],
    ["manage", "/ˈmænɪdʒ/", "v. 管理；设法做到", "She manages a small team.", "她管理一个小团队。"],
    ["manufacture", "/ˌmænjuˈfæktʃə(r)/", "v./n. 制造；生产", "The factory manufactures toys.", "这家工厂生产玩具。"],
    ["margin", "/ˈmɑːdʒɪn/", "n. 边缘；利润空间", "There is little margin for error.", "几乎没有犯错空间。"],
    ["measure", "/ˈmeʒə(r)/", "v./n. 测量；措施", "Measure the length of the table.", "量一下桌子的长度。"],
    ["method", "/ˈmeθəd/", "n. 方法；办法", "This method works well.", "这个方法很有效。"],
    ["minor", "/ˈmaɪnə(r)/", "adj. 较小的；次要的", "It was a minor mistake.", "这是个的小错误。"],
    ["modify", "/ˈmɒdɪfaɪ/", "v. 修改；调整", "We modified the design.", "我们修改了设计。"],
    ["monitor", "/ˈmɒnɪtə(r)/", "v./n. 监控；显示器", "Monitor your progress weekly.", "每周关注你的进度。"],
    ["motivate", "/ˈməʊtɪveɪt/", "v. 激励；促使", "Good goals motivate us.", "好目标激励我们。"],
    ["negative", "/ˈneɡətɪv/", "adj. 消极的；负面的", "Try to avoid negative thoughts.", "尽量避免消极想法。"],
    ["neglect", "/nɪˈɡlekt/", "v./n. 忽视；疏忽", "Do not neglect your health.", "不要忽视健康。"],
    ["negotiate", "/nɪˈɡəʊʃieɪt/", "v. 谈判；协商", "They negotiated a better price.", "他们谈到了更好的价格。"],
    ["normal", "/ˈnɔːml/", "adj. 正常的；普通的", "It is normal to feel nervous.", "感到紧张很正常。"],
    ["notice", "/ˈnəʊtɪs/", "v./n. 注意；通知", "Did you notice the change?", "你注意到变化了吗？"],
    ["obey", "/əˈbeɪ/", "v. 服从；遵守", "Obey the traffic rules.", "遵守交通规则。"],
    ["object", "/ˈɒbdʒɪkt/", "n./v. 物体；反对", "I object to this plan.", "我反对这个计划。"],
    ["observe", "/əbˈzɜːv/", "v. 观察；遵守", "Observe how people react.", "观察人们如何反应。"],
    ["obtain", "/əbˈteɪn/", "v. 获得；得到", "You can obtain the form online.", "你可以在网上获取表格。"],
    ["obvious", "/ˈɒbviəs/", "adj. 明显的；显然的", "The answer is obvious.", "答案很明显。"],
    ["occur", "/əˈkɜː(r)/", "v. 发生；出现", "The accident occurred at noon.", "事故发生在中午。"],
    ["offer", "/ˈɒfə(r)/", "v./n. 提供；提议", "They offered me a job.", "他们给了我一份工作。"],
    ["operate", "/ˈɒpəreɪt/", "v. 操作；运转", "Can you operate this machine?", "你会操作这台机器吗？"],
    ["opportunity", "/ˌɒpəˈtjuːnəti/", "n. 机会；时机", "Do not miss this opportunity.", "不要错过这个机会。"],
    ["oppose", "/əˈpəʊz/", "v. 反对；抵制", "Many people oppose the plan.", "许多人反对这个计划。"],
    ["option", "/ˈɒpʃn/", "n. 选择；选项", "You have another option.", "你还有另一个选择。"],
    ["organize", "/ˈɔːɡənaɪz/", "v. 组织；整理", "She organized the files neatly.", "她把文件整理得很整齐。"],
    ["original", "/əˈrɪdʒənl/", "adj./n. 最初的；原作", "Keep the original copy.", "保留原件。"],
    ["overcome", "/ˌəʊvəˈkʌm/", "v. 克服；战胜", "She overcame her fear.", "她克服了恐惧。"],
    ["participate", "/pɑːˈtɪsɪpeɪt/", "v. 参加；参与", "Everyone can participate.", "每个人都可以参加。"],
    ["particular", "/pəˈtɪkjələ(r)/", "adj. 特定的；特别的", "Is there a particular reason?", "有特别的原因吗？"],
    ["perform", "/pəˈfɔːm/", "v. 表演；执行", "The team performed well.", "团队表现很好。"],
    ["permit", "/pəˈmɪt/", "v./n. 允许；许可证", "Smoking is not permitted here.", "这里不允许吸烟。"],
    ["persuade", "/pəˈsweɪd/", "v. 说服；劝说", "I persuaded him to stay.", "我说服他留下。"],
    ["predict", "/prɪˈdɪkt/", "v. 预测；预言", "It is hard to predict the future.", "很难预测未来。"],
    ["prefer", "/prɪˈfɜː(r)/", "v. 更喜欢；宁愿", "I prefer tea to coffee.", "比起咖啡我更喜欢茶。"],
    ["prepare", "/prɪˈpeə(r)/", "v. 准备；预备", "Prepare for the exam early.", "早点准备考试。"],
    ["present", "/ˈpreznt/", "adj./n./v. 现在的；礼物；呈现", "She gave me a present.", "她送了我一份礼物。"],
    ["prevent", "/prɪˈvent/", "v. 阻止；预防", "Wash your hands to prevent illness.", "洗手预防疾病。"],
    ["previous", "/ˈpriːviəs/", "adj. 以前的；先前的", "I met him the previous day.", "我前一天见过他。"],
    ["principle", "/ˈprɪnsəpl/", "n. 原则；原理", "Stick to your principles.", "坚持你的原则。"],
    ["process", "/ˈprəʊses/", "n./v. 过程；处理", "Learning is a slow process.", "学习是一个缓慢的过程。"],
    ["produce", "/prəˈdjuːs/", "v. 生产；产生", "The farm produces fresh vegetables.", "农场生产新鲜蔬菜。"],
    ["profit", "/ˈprɒfɪt/", "n./v. 利润；获益", "The shop made a small profit.", "这家店赚了一点利润。"],
    ["progress", "/ˈprəʊɡres/", "n./v. 进步；进展", "You are making good progress.", "你进步很大。"],
    ["project", "/ˈprɒdʒekt/", "n./v. 项目；投射", "The project starts next week.", "项目下周开始。"],
    ["promote", "/prəˈməʊt/", "v. 促进；提升", "They promote healthy habits.", "他们倡导健康习惯。"],
    ["prove", "/pruːv/", "v. 证明；证实", "Can you prove it?", "你能证明吗？"],
    ["provide", "/prəˈvaɪd/", "v. 提供；供给", "The hotel provides breakfast.", "酒店提供早餐。"],
    ["purchase", "/ˈpɜːtʃəs/", "v./n. 购买；采购", "She purchased a new laptop.", "她买了一台新笔记本。"],
    ["pursue", "/pəˈsjuː/", "v. 追求；从事", "He pursues his dream.", "他追求自己的梦想。"],
    ["quality", "/ˈkwɒləti/", "n. 质量；品质", "Quality matters more than quantity.", "质量比数量重要。"],
    ["quantity", "/ˈkwɒntəti/", "n. 数量；量", "A large quantity of water.", "大量的水。"],
    ["realize", "/ˈriːəlaɪz/", "v. 意识到；实现", "I realized my mistake.", "我意识到了错误。"],
    ["receive", "/rɪˈsiːv/", "v. 收到；接待", "Did you receive my message?", "你收到我的消息了吗？"],
    ["recognize", "/ˈrekəɡnaɪz/", "v. 认出；承认", "I did not recognize you.", "我没认出你。"],
    ["recommend", "/ˌrekəˈmend/", "v. 推荐；建议", "Can you recommend a book?", "你能推荐一本书吗？"],
    ["reduce", "/rɪˈdjuːs/", "v. 减少；降低", "Reduce screen time before bed.", "睡前减少屏幕时间。"],
    ["refer", "/rɪˈfɜː(r)/", "v. 提到；参考", "What do you refer to?", "你指的是什么？"],
    ["reflect", "/rɪˈflekt/", "v. 反映；反思", "The result reflects your effort.", "结果反映了你的努力。"],
    ["refuse", "/rɪˈfjuːz/", "v. 拒绝", "She refused to give up.", "她拒绝放弃。"],
    ["regard", "/rɪˈɡɑːd/", "v./n. 认为；关注", "I regard him as a friend.", "我把他当朋友。"],
    ["region", "/ˈriːdʒən/", "n. 地区；区域", "This region is famous for tea.", "这个地区以茶闻名。"],
    ["reject", "/rɪˈdʒekt/", "v. 拒绝；驳回", "They rejected the offer.", "他们拒绝了这个提议。"],
    ["relate", "/rɪˈleɪt/", "v. 联系；讲述", "I can relate to your story.", "我能理解你的故事。"],
    ["release", "/rɪˈliːs/", "v./n. 释放；发布", "They released a new song.", "他们发布了一首新歌。"],
    ["rely", "/rɪˈlaɪ/", "v. 依靠；依赖", "You can rely on me.", "你可以依靠我。"],
    ["remain", "/rɪˈmeɪn/", "v. 保持；剩下", "Please remain calm.", "请保持冷静。"],
    ["remove", "/rɪˈmuːv/", "v. 移除；去掉", "Remove the old label.", "去掉旧标签。"],
    ["replace", "/rɪˈpleɪs/", "v. 替换；代替", "Replace the battery.", "更换电池。"],
    ["represent", "/ˌreprɪˈzent/", "v. 代表；表现", "This color represents hope.", "这个颜色代表希望。"],
    ["require", "/rɪˈkwaɪə(r)/", "v. 需要；要求", "This job requires patience.", "这份工作需要耐心。"],
    ["research", "/rɪˈsɜːtʃ/", "n./v. 研究；调查", "She does research on sleep.", "她研究睡眠。"],
    ["reserve", "/rɪˈzɜːv/", "v./n. 预订；保留", "I reserved a table for two.", "我订了一张两人桌。"],
    ["resist", "/rɪˈzɪst/", "v. 抵抗；忍住", "I cannot resist sweets.", "我抵挡不住甜食。"],
    ["resolve", "/rɪˈzɒlv/", "v. 解决；决心", "They resolved the conflict.", "他们解决了冲突。"],
    ["resource", "/rɪˈsɔːs/", "n. 资源；资料", "Time is a limited resource.", "时间是有限资源。"],
    ["respond", "/rɪˈspɒnd/", "v. 回应；反应", "She responded with a smile.", "她用微笑回应。"],
    ["restrict", "/rɪˈstrɪkt/", "v. 限制；约束", "Restrict your intake of sugar.", "限制糖的摄入。"],
    ["result", "/rɪˈzʌlt/", "n./v. 结果；导致", "The result was better than expected.", "结果比预期好。"],
    ["retain", "/rɪˈteɪn/", "v. 保留；保持", "The soil retains water.", "土壤能保住水分。"],
    ["reveal", "/rɪˈviːl/", "v. 揭示；透露", "The test revealed a problem.", "测试揭示了一个问题。"],
    ["reward", "/rɪˈwɔːd/", "n./v. 奖励；回报", "Hard work brings its own reward.", "努力本身就有回报。"],
    ["satisfy", "/ˈsætɪsfaɪ/", "v. 使满意；满足", "The answer satisfied everyone.", "这个答案让所有人满意。"],
    ["scale", "/skeɪl/", "n./v. 规模；比例", "The project is small in scale.", "这个项目规模很小。"],
    ["schedule", "/ˈʃedjuːl/", "n./v. 日程；安排", "My schedule is full today.", "我今天日程满了。"],
    ["seek", "/siːk/", "v. 寻找；寻求", "Seek help when you need it.", "需要时寻求帮助。"],
    ["select", "/sɪˈlekt/", "v. 选择；挑选", "Select one answer.", "选择一个答案。"],
    ["separate", "/ˈsepəreɪt/", "v./adj. 分开；单独的", "Separate the white and colored clothes.", "把白色和彩色衣服分开。"],
    ["serious", "/ˈsɪəriəs/", "adj. 严肃的；严重的", "This is a serious problem.", "这是个严重问题。"],
    ["serve", "/sɜːv/", "v. 服务；供应", "The cafe serves good coffee.", "这家咖啡馆的咖啡不错。"],
    ["settle", "/ˈsetl/", "v. 解决；定居", "They settled the dispute.", "他们解决了争端。"],
    ["share", "/ʃeə(r)/", "v./n. 分享；份额", "Share your idea with us.", "把你的想法分享给我们。"],
    ["shift", "/ʃɪft/", "v./n. 转移；轮班", "The wind shifted to the east.", "风转向东边。"],
    ["significant", "/sɪɡˈnɪfɪkənt/", "adj. 重要的；显著的", "There was a significant improvement.", "有显著改善。"],
    ["similar", "/ˈsɪmələ(r)/", "adj. 相似的；类似的", "We have similar tastes.", "我们品味相似。"],
    ["simple", "/ˈsɪmpl/", "adj. 简单的；朴素的", "Keep the design simple.", "设计保持简单。"],
    ["situation", "/ˌsɪtʃuˈeɪʃn/", "n. 情况；形势", "The situation is under control.", "局势已得到控制。"],
    ["skill", "/skɪl/", "n. 技能；技巧", "Reading is a useful skill.", "阅读是一项有用的技能。"],
    ["slight", "/slaɪt/", "adj. 轻微的；细小的", "There is a slight difference.", "有一点细微差别。"],
    ["solve", "/sɒlv/", "v. 解决；解答", "Let us solve it together.", "我们一起解决。"],
    ["source", "/sɔːs/", "n. 来源；源头", "Check the source of the news.", "核实消息来源。"],
    ["specific", "/spəˈsɪfɪk/", "adj. 具体的；特定的", "Give me a specific example.", "给我一个具体例子。"],
    ["standard", "/ˈstændəd/", "n./adj. 标准；标准的", "The food meets high standards.", "食物达到高标准。"],
    ["strategy", "/ˈstrætədʒi/", "n. 策略；战略", "We need a better strategy.", "我们需要更好的策略。"],
    ["stress", "/stres/", "n./v. 压力；强调", "Exercise reduces stress.", "运动减轻压力。"],
    ["structure", "/ˈstrʌktʃə(r)/", "n./v. 结构；构造", "The essay has a clear structure.", "这篇文章结构清晰。"],
    ["struggle", "/ˈstrʌɡl/", "v./n. 挣扎；努力", "She struggled with the question.", "她努力思考这个问题。"],
    ["succeed", "/səkˈsiːd/", "v. 成功；接替", "You will succeed if you persist.", "坚持就会成功。"],
    ["suffer", "/ˈsʌfə(r)/", "v. 遭受；受苦", "He suffered from headaches.", "他饱受头痛困扰。"],
    ["suggest", "/səˈdʒest/", "v. 建议；暗示", "I suggest taking a break.", "我建议休息一下。"],
    ["supply", "/səˈplaɪ/", "n./v. 供应；提供", "The supply is limited.", "供应有限。"],
    ["support", "/səˈpɔːt/", "v./n. 支持；支撑", "Thank you for your support.", "谢谢你的支持。"],
    ["suppose", "/səˈpəʊz/", "v. 假设；认为", "I suppose you are right.", "我想你是对的。"],
    ["survive", "/səˈvaɪv/", "v. 生存；幸存", "Few plants survive in the desert.", "沙漠里很少有植物存活。"],
    ["system", "/ˈsɪstəm/", "n. 系统；制度", "The system works well.", "这个系统运行良好。"],
    ["target", "/ˈtɑːɡɪt/", "n./v. 目标；瞄准", "Set a clear target.", "设定一个明确目标。"],
    ["task", "/tɑːsk/", "n. 任务；工作", "This task takes time.", "这项任务需要时间。"],
    ["technology", "/tekˈnɒlədʒi/", "n. 技术；科技", "Technology changes fast.", "科技变化很快。"],
    ["tend", "/tend/", "v. 倾向于；照料", "People tend to forget details.", "人们容易忘记细节。"],
    ["theory", "/ˈθɪəri/", "n. 理论；学说", "The theory needs testing.", "这个理论需要验证。"],
    ["therefore", "/ˈðeəfɔː(r)/", "adv. 因此；所以", "It rained; therefore we stayed in.", "下雨了，所以我们待在家里。"],
    ["threat", "/θret/", "n. 威胁；恐吓", "Pollution is a threat to health.", "污染威胁健康。"],
    ["tolerate", "/ˈtɒləreɪt/", "v. 容忍；忍受", "I cannot tolerate rudeness.", "我无法容忍无礼。"],
    ["total", "/ˈtəʊtl/", "adj./n. 总的；总数", "The total cost is 200 yuan.", "总费用是 200 元。"],
    ["tough", "/tʌf/", "adj. 艰难的；坚韧的", "It was a tough decision.", "这是个艰难的决定。"],
    ["trade", "/treɪd/", "n./v. 贸易；交换", "They trade with many countries.", "他们和许多国家做生意。"],
    ["tradition", "/trəˈdɪʃn/", "n. 传统；惯例", "It is a family tradition.", "这是家庭传统。"],
    ["transfer", "/trænsˈfɜː(r)/", "v./n. 转移；转让", "Transfer the files to your laptop.", "把文件传到笔记本上。"],
    ["transform", "/trænsˈfɔːm/", "v. 改变；转化", "The city transformed in ten years.", "这座城市十年间变了样。"],
    ["trend", "/trend/", "n. 趋势；潮流", "The trend is toward simpler design.", "趋势是更简约的设计。"],
    ["trial", "/ˈtraɪəl/", "n. 试验；审判", "The trial lasted a month.", "审判持续了一个月。"],
    ["trust", "/trʌst/", "v./n. 信任；信赖", "Trust your instincts.", "相信你的直觉。"],
    ["typical", "/ˈtɪpɪkl/", "adj. 典型的；有代表性的", "This is a typical example.", "这是一个典型例子。"],
    ["unique", "/juˈniːk/", "adj. 独特的；唯一的", "Everyone is unique.", "每个人都是独特的。"],
    ["unite", "/juˈnaɪt/", "v. 联合；团结", "The team united for the goal.", "团队为目标团结起来。"],
    ["valuable", "/ˈvæljuəbl/", "adj. 有价值的；宝贵的", "Time is valuable.", "时间很宝贵。"],
    ["various", "/ˈveəriəs/", "adj. 各种各样的", "We have various options.", "我们有多种选择。"],
    ["vary", "/ˈveəri/", "v. 变化；不同", "Prices vary by season.", "价格随季节变化。"],
    ["victim", "/ˈvɪktɪm/", "n. 受害者；牺牲品", "The victim was taken to hospital.", "受害者被送往医院。"],
    ["view", "/vjuː/", "n./v. 观点；观看", "What is your view?", "你的观点是什么？"],
    ["violent", "/ˈvaɪələnt/", "adj. 暴力的；猛烈的", "Avoid violent content.", "避免暴力内容。"],
    ["virtual", "/ˈvɜːtʃuəl/", "adj. 虚拟的；实际上的", "We had a virtual meeting.", "我们开了线上会议。"],
    ["volunteer", "/ˌvɒlənˈtɪə(r)/", "n./v. 志愿者；自愿", "She volunteers at the shelter.", "她在收容所做志愿者。"],
    ["warn", "/wɔːn/", "v. 警告；提醒", "I warned him about the risk.", "我提醒过他风险。"],
    ["waste", "/weɪst/", "v./n. 浪费；废物", "Do not waste your time.", "不要浪费时间。"],
    ["wealth", "/welθ/", "n. 财富；丰富", "Health is wealth.", "健康就是财富。"],
    ["weigh", "/weɪ/", "v. 称重；权衡", "Weigh the pros and cons.", "权衡利弊。"],
    ["willing", "/ˈwɪlɪŋ/", "adj. 愿意的；乐意的", "I am willing to help.", "我愿意帮忙。"],
    ["wonder", "/ˈwʌndə(r)/", "v./n. 想知道；奇迹", "I wonder what happened.", "我想知道发生了什么。"],
    ["worth", "/wɜːθ/", "adj./n. 值得的；价值", "The book is worth reading.", "这本书值得一读。"],
    ["withdraw", "/wɪðˈdrɔː/", "v. 撤回；取款", "He withdrew his application.", "他撤回了申请。"]
  ].map(W);

  var CET6 = [
    ["abolish", "/əˈbɒlɪʃ/", "v. 废除；取消", "The law was abolished last year.", "这项法律去年被废除了。"],
    ["abrupt", "/əˈbrʌpt/", "adj. 突然的；唐突的", "The meeting came to an abrupt end.", "会议突然结束了。"],
    ["absurd", "/əbˈsɜːd/", "adj. 荒唐的；可笑的", "The idea sounds absurd.", "这个想法听起来很荒唐。"],
    ["abundance", "/əˈbʌndəns/", "n. 丰富；大量", "There is an abundance of fresh fruit.", "这里有大量新鲜水果。"],
    ["accommodate", "/əˈkɒmədeɪt/", "v. 容纳；适应", "The hall can accommodate 300 people.", "大厅可容纳 300 人。"],
    ["accumulate", "/əˈkjuːmjəleɪt/", "v. 积累；积聚", "Dust accumulated on the shelves.", "架子上积了灰。"],
    ["adhere", "/ədˈhɪə(r)/", "v. 坚持；黏附", "Please adhere to the rules.", "请遵守规则。"],
    ["adjacent", "/əˈdʒeɪsnt/", "adj. 邻近的；毗连的", "The hotel is adjacent to the station.", "酒店紧邻车站。"],
    ["advocate", "/ˈædvəkeɪt/", "v./n. 提倡；拥护者", "She advocates a balanced life.", "她提倡平衡的生活。"],
    ["aesthetic", "/iːsˈθetɪk/", "adj. 审美的；美学的", "The design has aesthetic value.", "这个设计有审美价值。"],
    ["alleviate", "/əˈliːvieɪt/", "v. 缓解；减轻", "The medicine alleviated the pain.", "药物缓解了疼痛。"],
    ["allocate", "/ˈæləkeɪt/", "v. 分配；拨给", "We allocated time for questions.", "我们留出了提问时间。"],
    ["ambiguous", "/æmˈbɪɡjuəs/", "adj. 模棱两可的；含糊的", "His answer was ambiguous.", "他的回答含糊不清。"],
    ["amend", "/əˈmend/", "v. 修订；修改", "They amended the contract.", "他们修改了合同。"],
    ["analogy", "/əˈnælədʒi/", "n. 类比；比喻", "He drew an analogy between the two.", "他把两者作了类比。"],
    ["anonymous", "/əˈnɒnɪməs/", "adj. 匿名的；无名的", "She received an anonymous letter.", "她收到一封匿名信。"],
    ["anticipate", "/ænˈtɪsɪpeɪt/", "v. 预料；期待", "We anticipate a busy week.", "我们预计这周会很忙。"],
    ["arbitrary", "/ˈɑːbɪtrəri/", "adj. 任意的；专断的", "The decision seemed arbitrary.", "这个决定看起来太随意。"],
    ["articulate", "/ɑːˈtɪkjuleɪt/", "v./adj. 清楚表达；口齿清楚的", "She articulated her concerns clearly.", "她清楚地表达了自己的担忧。"],
    ["aspire", "/əˈspaɪə(r)/", "v. 渴望；立志", "He aspires to be a writer.", "他立志成为作家。"],
    ["assert", "/əˈsɜːt/", "v. 断言；维护", "She asserted her right to speak.", "她主张自己的发言权。"],
    ["attain", "/əˈteɪn/", "v. 达到；获得", "He attained his goal at last.", "他终于达到了目标。"],
    ["attribute", "/əˈtrɪbjuːt/", "v./n. 归因于；属性", "She attributes her success to practice.", "她把成功归因于练习。"],
    ["authentic", "/ɔːˈθentɪk/", "adj. 真正的；可信的", "This is an authentic recipe.", "这是一个正宗食谱。"],
    ["autonomy", "/ɔːˈtɒnəmi/", "n. 自治；自主权", "The region has greater autonomy.", "该地区有更大的自治权。"],
    ["bias", "/ˈbaɪəs/", "n./v. 偏见；使有偏见", "Avoid bias in your research.", "研究中要避免偏见。"],
    ["bolster", "/ˈbəʊlstə(r)/", "v. 支持；增强", "The news bolstered confidence.", "这个消息增强了信心。"],
    ["breach", "/briːtʃ/", "n./v. 违反；缺口", "They breached the agreement.", "他们违反了协议。"],
    ["cater", "/ˈkeɪtə(r)/", "v. 迎合；提供饮食", "The app caters to young readers.", "这个应用迎合年轻读者。"],
    ["chronic", "/ˈkrɒnɪk/", "adj. 慢性的；长期的", "He suffers from chronic pain.", "他饱受慢性疼痛困扰。"],
    ["coincide", "/ˌkəʊɪnˈsaɪd/", "v. 同时发生；一致", "Our holidays coincide this year.", "今年我们的假期重合了。"],
    ["collaborate", "/kəˈlæbəreɪt/", "v. 合作；协作", "The two teams collaborated closely.", "两个团队密切合作。"],
    ["commence", "/kəˈmens/", "v. 开始；着手", "The ceremony will commence at nine.", "仪式将于九点开始。"],
    ["commodity", "/kəˈmɒdəti/", "n. 商品；日用品", "Water is a precious commodity.", "水是珍贵的商品。"],
    ["compatible", "/kəmˈpætəbl/", "adj. 兼容的；合得来的", "This app is compatible with your phone.", "这个应用与你的手机兼容。"],
    ["compel", "/kəmˈpel/", "v. 迫使；强制", "The rain compelled us to stay inside.", "下雨迫使我们待在室内。"],
    ["compensate", "/ˈkɒmpenseɪt/", "v. 补偿；弥补", "Nothing can compensate for lost time.", "没有什么能弥补失去的时间。"],
    ["compile", "/kəmˈpaɪl/", "v. 汇编；编译", "She compiled a list of resources.", "她汇编了一份资源清单。"],
    ["complement", "/ˈkɒmplɪment/", "v./n. 补充；补足物", "The colors complement each other.", "这些颜色相互映衬。"],
    ["comply", "/kəmˈplaɪ/", "v. 遵守；服从", "All staff must comply with the policy.", "所有员工必须遵守政策。"],
    ["comprehensive", "/ˌkɒmprɪˈhensɪv/", "adj. 全面的；综合的", "We need a comprehensive plan.", "我们需要一个全面计划。"],
    ["compromise", "/ˈkɒmprəmaɪz/", "n./v. 妥协；折中", "They reached a compromise.", "他们达成了妥协。"],
    ["conceal", "/kənˈsiːl/", "v. 隐藏；隐瞒", "He concealed his disappointment.", "他隐藏了失望。"],
    ["concede", "/kənˈsiːd/", "v. 承认；让步", "She conceded that she was wrong.", "她承认自己错了。"],
    ["concise", "/kənˈsaɪs/", "adj. 简洁的；简明的", "Keep your answer concise.", "回答要简洁。"],
    ["condemn", "/kənˈdem/", "v. 谴责；判刑", "They condemned the violence.", "他们谴责暴力。"],
    ["confer", "/kənˈfɜː(r)/", "v. 授予；商议", "The university conferred a degree.", "大学授予了学位。"],
    ["confront", "/kənˈfrʌnt/", "v. 面对；对抗", "We must confront the problem.", "我们必须面对问题。"],
    ["consensus", "/kənˈsensəs/", "n. 共识；一致意见", "The group reached a consensus.", "小组达成了共识。"],
    ["conserve", "/kənˈsɜːv/", "v. 保护；节约", "We should conserve water.", "我们应该节约用水。"],
    ["consolidate", "/kənˈsɒlɪdeɪt/", "v. 巩固；合并", "They consolidated their gains.", "他们巩固了成果。"],
    ["constitute", "/ˈkɒnstɪtjuːt/", "v. 构成；组成", "These parts constitute the whole.", "这些部分构成整体。"],
    ["constrain", "/kənˈstreɪn/", "v. 限制；约束", "Time constrains our choices.", "时间限制了我们的选择。"],
    ["contaminate", "/kənˈtæmɪneɪt/", "v. 污染；弄脏", "The river was contaminated.", "河流被污染了。"],
    ["contemplate", "/ˈkɒntempleɪt/", "v. 沉思；考虑", "She contemplated the offer.", "她考虑了这个提议。"],
    ["contradict", "/ˌkɒntrəˈdɪkt/", "v. 反驳；与…矛盾", "The facts contradict his story.", "事实与他的说法矛盾。"],
    ["controversial", "/ˌkɒntrəˈvɜːʃl/", "adj. 有争议的", "It is a controversial topic.", "这是一个有争议的话题。"],
    ["converge", "/kənˈvɜːdʒ/", "v. 汇聚；集中", "The paths converge at the lake.", "小路在湖边汇合。"],
    ["convey", "/kənˈveɪ/", "v. 传达；运送", "Words cannot convey my thanks.", "言语无法表达我的感谢。"],
    ["credible", "/ˈkredəbl/", "adj. 可信的；可靠的", "The witness gave a credible account.", "证人提供了可信的陈述。"],
    ["cultivate", "/ˈkʌltɪveɪt/", "v. 培养；耕作", "Cultivate a habit of reading.", "培养阅读习惯。"],
    ["curb", "/kɜːb/", "v./n. 抑制；路缘", "We must curb waste.", "我们必须抑制浪费。"],
    ["deceive", "/dɪˈsiːv/", "v. 欺骗；蒙蔽", "Do not deceive yourself.", "不要欺骗自己。"],
    ["dedicate", "/ˈdedɪkeɪt/", "v. 奉献；致力于", "She dedicated her life to music.", "她把一生奉献给音乐。"],
    ["deficit", "/ˈdefɪsɪt/", "n. 赤字；不足", "The budget deficit is growing.", "预算赤字在扩大。"],
    ["degrade", "/dɪˈɡreɪd/", "v. 降低；退化", "Plastic waste degrades the soil.", "塑料垃圾使土壤退化。"],
    ["deliberate", "/dɪˈlɪbərət/", "adj./v. 故意的；仔细考虑", "It was a deliberate choice.", "这是故意的选择。"],
    ["denote", "/dɪˈnəʊt/", "v. 表示；意味着", "The red light denotes danger.", "红灯表示危险。"],
    ["deprive", "/dɪˈpraɪv/", "v. 剥夺；使丧失", "Noise deprived me of sleep.", "噪音让我无法入睡。"],
    ["derive", "/dɪˈraɪv/", "v. 获得；源自", "She derives joy from painting.", "她从绘画中获得快乐。"],
    ["descend", "/dɪˈsend/", "v. 下降；下来", "The plane began to descend.", "飞机开始下降。"],
    ["designate", "/ˈdezɪɡneɪt/", "v. 指定；命名", "This area is designated for parking.", "这个区域被指定为停车区。"],
    ["deteriorate", "/dɪˈtɪəriəreɪt/", "v. 恶化；变坏", "His health deteriorated quickly.", "他的健康迅速恶化。"],
    ["deviate", "/ˈdiːvieɪt/", "v. 偏离；背离", "Do not deviate from the plan.", "不要偏离计划。"],
    ["diminish", "/dɪˈmɪnɪʃ/", "v. 减少；减弱", "The pain gradually diminished.", "疼痛逐渐减轻。"],
    ["discard", "/dɪsˈkɑːd/", "v. 丢弃；抛弃", "Discard old batteries safely.", "安全丢弃旧电池。"],
    ["disclose", "/dɪsˈkləʊz/", "v. 透露；揭露", "He refused to disclose the details.", "他拒绝透露细节。"],
    ["discrepancy", "/dɪsˈkrepənsi/", "n. 差异；不一致", "There is a discrepancy in the data.", "数据中有不一致之处。"],
    ["dispose", "/dɪˈspəʊz/", "v. 处理；丢弃", "Dispose of waste properly.", "妥善处理垃圾。"],
    ["disrupt", "/dɪsˈrʌpt/", "v. 扰乱；中断", "The storm disrupted traffic.", "暴风雨扰乱了交通。"],
    ["distort", "/dɪˈstɔːt/", "v. 扭曲；歪曲", "The media distorted the story.", "媒体歪曲了这件事。"],
    ["diverse", "/daɪˈvɜːs/", "adj. 多样的；不同的", "The city has a diverse culture.", "这座城市文化多元。"],
    ["doctrine", "/ˈdɒktrɪn/", "n. 教义；主义", "They questioned the doctrine.", "他们质疑这一教义。"],
    ["drastic", "/ˈdræstɪk/", "adj. 激烈的；极端的", "We need drastic measures.", "我们需要激烈措施。"],
    ["dubious", "/ˈdjuːbiəs/", "adj. 可疑的；半信半疑的", "The claim is dubious.", "这个说法可疑。"],
    ["dynamic", "/daɪˈnæmɪk/", "adj. 动态的；有活力的", "She has a dynamic personality.", "她性格很有活力。"],
    ["elaborate", "/ɪˈlæbərət/", "adj./v. 精心制作的；详细说明", "He gave an elaborate explanation.", "他做了详细解释。"],
    ["eligible", "/ˈelɪdʒəbl/", "adj. 有资格的；合适的", "Are you eligible for the scholarship?", "你有资格申请奖学金吗？"],
    ["embrace", "/ɪmˈbreɪs/", "v./n. 拥抱；接受", "She embraced the new idea.", "她接受了新想法。"],
    ["empirical", "/ɪmˈpɪrɪkl/", "adj. 经验主义的；实证的", "The theory lacks empirical evidence.", "这个理论缺乏实证证据。"],
    ["endeavor", "/ɪnˈdevə(r)/", "n./v. 努力；尽力", "We will endeavor to improve.", "我们将努力改进。"],
    ["endorse", "/ɪnˈdɔːs/", "v. 支持；背书", "The doctor endorsed the plan.", "医生支持这个计划。"],
    ["entail", "/ɪnˈteɪl/", "v. 牵涉；需要", "The job entails a lot of travel.", "这份工作需要经常出差。"],
    ["entity", "/ˈentəti/", "n. 实体；存在", "The company is a separate entity.", "公司是一个独立实体。"],
    ["equivalent", "/ɪˈkwɪvələnt/", "adj./n. 等同的；等价物", "One mile is equivalent to 1.6 kilometers.", "一英里等于 1.6 公里。"],
    ["erode", "/ɪˈrəʊd/", "v. 侵蚀；削弱", "Water erodes the rock.", "水侵蚀岩石。"],
    ["essence", "/ˈesns/", "n. 本质；精华", "Trust is the essence of friendship.", "信任是友谊的本质。"],
    ["evoke", "/ɪˈvəʊk/", "v. 唤起；引起", "The song evoked old memories.", "这首歌唤起了旧回忆。"],
    ["exaggerate", "/ɪɡˈzædʒəreɪt/", "v. 夸大；夸张", "Do not exaggerate the risk.", "不要夸大风险。"],
    ["exceptional", "/ɪkˈsepʃənl/", "adj. 杰出的；异常的", "She has exceptional talent.", "她有非凡的天赋。"],
    ["exclude", "/ɪkˈskluːd/", "v. 排除；不包括", "The price excludes tax.", "价格不含税。"],
    ["exploit", "/ɪkˈsplɔɪt/", "v./n. 利用；开发；功绩", "We should exploit solar energy.", "我们应该利用太阳能。"],
    ["facilitate", "/fəˈsɪlɪteɪt/", "v. 促进；使便利", "The app facilitates communication.", "这个应用方便了沟通。"],
    ["feasible", "/ˈfiːzəbl/", "adj. 可行的；可能的", "Is the plan feasible?", "这个计划可行吗？"],
    ["fluctuate", "/ˈflʌktʃueɪt/", "v. 波动；起伏", "Prices fluctuate with demand.", "价格随需求波动。"],
    ["formulate", "/ˈfɔːmjuleɪt/", "v. 制定；阐述", "They formulated a new policy.", "他们制定了新政策。"],
    ["foster", "/ˈfɒstə(r)/", "v. 培养；促进", "Reading fosters imagination.", "阅读培养想象力。"],
    ["fragile", "/ˈfrædʒaɪl/", "adj. 脆弱的；易碎的", "The glass is fragile.", "玻璃易碎。"],
    ["frustrate", "/frʌˈstreɪt/", "v. 使沮丧；挫败", "The delay frustrated everyone.", "延误让大家很沮丧。"],
    ["fundamental", "/ˌfʌndəˈmentl/", "adj./n. 基本的；基础", "Education is a fundamental right.", "教育是一项基本权利。"],
    ["gloomy", "/ˈɡluːmi/", "adj. 阴暗的；沮丧的", "The weather was gloomy.", "天气阴沉。"],
    ["hamper", "/ˈhæmpə(r)/", "v. 妨碍；阻碍", "Bad weather hampered the rescue.", "恶劣天气阻碍了救援。"],
    ["hierarchy", "/ˈhaɪərɑːki/", "n. 等级制度；层级", "The company has a flat hierarchy.", "公司层级扁平。"],
    ["hypothesis", "/haɪˈpɒθəsɪs/", "n. 假设；假说", "The data supports the hypothesis.", "数据支持这个假设。"],
    ["identical", "/aɪˈdentɪkl/", "adj. 完全相同的", "The twins look identical.", "这对双胞胎长得一模一样。"],
    ["illuminate", "/ɪˈluːmɪneɪt/", "v. 照亮；阐明", "The lamps illuminated the path.", "灯照亮了小路。"],
    ["immense", "/ɪˈmens/", "adj. 巨大的；极大的", "The project required immense effort.", "这个项目需要巨大努力。"],
    ["implement", "/ˈɪmplɪment/", "v./n. 实施；工具", "They implemented the new system.", "他们实施了新系统。"],
    ["implicit", "/ɪmˈplɪsɪt/", "adj. 含蓄的；隐含的", "There was an implicit warning.", "其中有隐含的警告。"],
    ["impose", "/ɪmˈpəʊz/", "v. 强加；征收", "Do not impose your views on others.", "不要把你的观点强加于人。"],
    ["incentive", "/ɪnˈsentɪv/", "n. 激励；诱因", "Bonuses are an incentive to work harder.", "奖金是努力工作的激励。"],
    ["incorporate", "/ɪnˈkɔːpəreɪt/", "v. 包含；合并", "The design incorporates new ideas.", "设计融合了新想法。"],
    ["indigenous", "/ɪnˈdɪdʒənəs/", "adj. 土生土长的；本地的", "The plant is indigenous to the region.", "这种植物原产于该地区。"],
    ["inevitable", "/ɪnˈevɪtəbl/", "adj. 不可避免的", "Change is inevitable.", "变化不可避免。"],
    ["infer", "/ɪnˈfɜː(r)/", "v. 推断；推论", "What can we infer from this?", "我们能从中推断出什么？"],
    ["inherent", "/ɪnˈhɪərənt/", "adj. 固有的；内在的", "Risk is inherent in the job.", "这份工作本身有风险。"],
    ["inhibit", "/ɪnˈhɪbɪt/", "v. 抑制；阻碍", "Fear can inhibit learning.", "恐惧会阻碍学习。"],
    ["initiate", "/ɪˈnɪʃieɪt/", "v. 发起；开始", "They initiated a new project.", "他们发起了一个新项目。"],
    ["innovative", "/ˈɪnəveɪtɪv/", "adj. 创新的；新颖的", "The app has an innovative design.", "这个应用设计新颖。"],
    ["integrate", "/ˈɪntɪɡreɪt/", "v. 整合；融入", "We integrated the two systems.", "我们整合了两个系统。"],
    ["integrity", "/ɪnˈteɡrəti/", "n. 正直；完整", "She acted with integrity.", "她为人正直。"],
    ["intensify", "/ɪnˈtensɪfaɪ/", "v. 加强；加剧", "The rain intensified.", "雨势加强了。"],
    ["interpret", "/ɪnˈtɜːprɪt/", "v. 解释；口译", "How do you interpret this line?", "你如何解释这句话？"],
    ["intervene", "/ˌɪntəˈviːn/", "v. 干预；介入", "The teacher intervened in the argument.", "老师介入了争吵。"],
    ["intricate", "/ˈɪntrɪkət/", "adj. 错综复杂的；精细的", "The pattern is intricate.", "这个图案很精细。"],
    ["intrinsic", "/ɪnˈtrɪnsɪk/", "adj. 内在的；固有的", "Curiosity is intrinsic to learning.", "好奇心是学习的内在动力。"],
    ["intuition", "/ˌɪntjuˈɪʃn/", "n. 直觉", "Trust your intuition.", "相信你的直觉。"],
    ["legitimate", "/lɪˈdʒɪtɪmət/", "adj. 合法的；合理的", "She has a legitimate reason.", "她有正当理由。"],
    ["liberal", "/ˈlɪbərəl/", "adj. 自由的；开明的", "He holds liberal views.", "他持有开明的观点。"],
    ["manipulate", "/məˈnɪpjuleɪt/", "v. 操纵；操作", "Do not let ads manipulate you.", "不要让广告操纵你。"],
    ["mediate", "/ˈmiːdieɪt/", "v. 调解；斡旋", "She mediated between the two sides.", "她在双方之间调解。"],
    ["merge", "/mɜːdʒ/", "v. 合并；融合", "The two companies merged.", "两家公司合并了。"],
    ["meticulous", "/məˈtɪkjələs/", "adj. 一丝不苟的；细致的", "She is meticulous about details.", "她对细节一丝不苟。"],
    ["mitigate", "/ˈmɪtɪɡeɪt/", "v. 减轻；缓和", "Trees help mitigate heat.", "树木有助于缓解高温。"],
    ["mobilize", "/ˈməʊbəlaɪz/", "v. 动员；调动", "They mobilized volunteers.", "他们动员了志愿者。"],
    ["momentum", "/məˈmentəm/", "n. 势头；动量", "The campaign gained momentum.", "活动势头增强。"],
    ["notorious", "/nəʊˈtɔːriəs/", "adj. 臭名昭著的", "The road is notorious for traffic.", "这条路以堵车出名。"],
    ["nourish", "/ˈnʌrɪʃ/", "v. 滋养；培养", "Good food nourishes the body.", "好食物滋养身体。"],
    ["obscure", "/əbˈskjʊə(r)/", "adj./v. 模糊的；使模糊", "The meaning is obscure.", "意思模糊不清。"],
    ["optimistic", "/ˌɒptɪˈmɪstɪk/", "adj. 乐观的", "She stays optimistic.", "她保持乐观。"],
    ["paradox", "/ˈpærədɒks/", "n. 悖论；矛盾", "It is a paradox of modern life.", "这是现代生活的一个悖论。"],
    ["parallel", "/ˈpærəlel/", "adj./n. 平行的；相似之处", "The two roads run parallel.", "两条路平行。"],
    ["passive", "/ˈpæsɪv/", "adj. 被动的；消极的", "Do not take a passive role.", "不要扮演被动角色。"],
    ["perceive", "/pəˈsiːv/", "v. 察觉；看待", "We perceive the world differently.", "我们看待世界的方式不同。"],
    ["persist", "/pəˈsɪst/", "v. 坚持；持续", "The problem persists.", "问题仍然存在。"],
    ["perspective", "/pəˈspektɪv/", "n. 视角；观点", "Try to see it from her perspective.", "试着从她的角度看。"],
    ["plausible", "/ˈplɔːzəbl/", "adj. 似乎合理的；可信的", "That is a plausible explanation.", "这个解释似乎合理。"],
    ["portray", "/pɔːˈtreɪ/", "v. 描绘；扮演", "The film portrays a small town.", "电影描绘了一个小镇。"],
    ["precede", "/prɪˈsiːd/", "v. 在…之前；先于", "A short speech preceded the meal.", "用餐前有一段简短讲话。"],
    ["precise", "/prɪˈsaɪs/", "adj. 精确的；准确的", "Give me the precise time.", "给我准确时间。"],
    ["preliminary", "/prɪˈlɪmɪnəri/", "adj. 初步的；预备的", "These are preliminary results.", "这些是初步结果。"],
    ["presume", "/prɪˈzjuːm/", "v. 假定；推测", "I presume you are ready.", "我猜你准备好了。"],
    ["prevail", "/prɪˈveɪl/", "v. 盛行；获胜", "Hope prevailed over fear.", "希望战胜了恐惧。"],
    ["profound", "/prəˈfaʊnd/", "adj. 深刻的；深远的", "The book had a profound impact.", "这本书影响深远。"],
    ["prohibit", "/prəˈhɪbɪt/", "v. 禁止；阻止", "The rules prohibit smoking.", "规定禁止吸烟。"],
    ["prolong", "/prəˈlɒŋ/", "v. 延长；拖延", "Do not prolong the meeting.", "不要延长会议。"],
    ["prominent", "/ˈprɒmɪnənt/", "adj. 突出的；著名的", "She is a prominent scientist.", "她是一位著名科学家。"],
    ["provoke", "/prəˈvəʊk/", "v. 激起；挑衅", "The news provoked anger.", "这个消息激起了愤怒。"],
    ["prudent", "/ˈpruːdnt/", "adj. 谨慎的；明智的", "It is prudent to save money.", "存钱是明智的。"],
    ["radical", "/ˈrædɪkl/", "adj. 根本的；激进的", "The plan needs radical change.", "计划需要根本改变。"],
    ["random", "/ˈrændəm/", "adj. 随机的；任意的", "The words appear in random order.", "单词随机出现。"],
    ["rational", "/ˈræʃnəl/", "adj. 理性的；合理的", "Make a rational decision.", "做一个理性的决定。"],
    ["reconcile", "/ˈrekənsaɪl/", "v. 调和；和解", "They reconciled after the argument.", "争吵后他们和好了。"],
    ["refine", "/rɪˈfaɪn/", "v. 提炼；改进", "We refined the design.", "我们改进了设计。"],
    ["reinforce", "/ˌriːɪnˈfɔːs/", "v. 加强；加固", "The evidence reinforces the theory.", "证据加强了这一理论。"],
    ["reluctant", "/rɪˈlʌktənt/", "adj. 不情愿的；勉强的", "She was reluctant to leave.", "她不愿离开。"],
    ["render", "/ˈrendə(r)/", "v. 使成为；提供", "The injury rendered him unable to walk.", "伤势使他无法行走。"],
    ["reproduce", "/ˌriːprəˈdjuːs/", "v. 繁殖；复制", "The machine reproduces sound.", "这台机器复制声音。"],
    ["resemble", "/rɪˈzembl/", "v. 像；类似于", "She resembles her mother.", "她像她妈妈。"],
    ["resilient", "/rɪˈzɪliənt/", "adj. 有韧性的；能恢复的", "Children are often resilient.", "孩子往往很有韧性。"],
    ["restrain", "/rɪˈstreɪn/", "v. 抑制；约束", "He restrained his anger.", "他抑制住怒火。"],
    ["retrieve", "/rɪˈtriːv/", "v. 取回；检索", "You can retrieve the file later.", "你可以稍后取回文件。"],
    ["rigid", "/ˈrɪdʒɪd/", "adj. 僵硬的；严格的", "The rules are too rigid.", "规则太死板。"],
    ["rigorous", "/ˈrɪɡərəs/", "adj. 严格的；严谨的", "The study used rigorous methods.", "研究采用了严谨方法。"],
    ["robust", "/rəʊˈbʌst/", "adj. 强健的；稳健的", "The system is robust.", "系统很稳健。"],
    ["scarce", "/skeəs/", "adj. 稀缺的；不足的", "Clean water is scarce here.", "这里干净水稀缺。"],
    ["skeptical", "/ˈskeptɪkl/", "adj. 怀疑的", "I am skeptical about the claim.", "我对这个说法持怀疑态度。"],
    ["sophisticated", "/səˈfɪstɪkeɪtɪd/", "adj. 复杂的；精密的；老练的", "The software is sophisticated.", "这个软件很精密。"],
    ["stable", "/ˈsteɪbl/", "adj. 稳定的；稳固的", "Keep the table stable.", "保持桌子稳固。"],
    ["stimulate", "/ˈstɪmjuleɪt/", "v. 刺激；激发", "Music stimulates creativity.", "音乐激发创造力。"],
    ["subordinate", "/səˈbɔːdɪnət/", "adj./n. 下级的；下属", "He is subordinate to the manager.", "他隶属于经理。"],
    ["substantial", "/səbˈstænʃl/", "adj. 大量的；实质的", "There was a substantial increase.", "有大幅增长。"],
    ["supplement", "/ˈsʌplɪmənt/", "n./v. 补充；增补", "She takes a vitamin supplement.", "她服用维生素补充剂。"],
    ["suppress", "/səˈpres/", "v. 压制；抑制", "He suppressed a smile.", "他忍住笑。"],
    ["sustain", "/səˈsteɪn/", "v. 维持；支撑", "It is hard to sustain this pace.", "很难维持这个速度。"],
    ["tackle", "/ˈtækl/", "v./n. 处理；对付", "We must tackle the problem.", "我们必须处理这个问题。"],
    ["tangible", "/ˈtændʒəbl/", "adj. 有形的；切实的", "We need tangible results.", "我们需要切实成果。"],
    ["tedious", "/ˈtiːdiəs/", "adj. 乏味的；冗长的", "The work is tedious.", "这项工作很乏味。"],
    ["tentative", "/ˈtentətɪv/", "adj. 试探性的；暂定的", "We made a tentative plan.", "我们做了暂定计划。"],
    ["terminate", "/ˈtɜːmɪneɪt/", "v. 终止；结束", "They terminated the contract.", "他们终止了合同。"],
    ["thrive", "/θraɪv/", "v. 繁荣；茁壮成长", "Plants thrive in sunlight.", "植物在阳光下茁壮成长。"],
    ["transmit", "/trænsˈmɪt/", "v. 传送；传播", "The device transmits data.", "这个设备传输数据。"],
    ["transparent", "/trænsˈpærənt/", "adj. 透明的；明显的", "The process should be transparent.", "过程应该透明。"],
    ["undergo", "/ˌʌndəˈɡəʊ/", "v. 经历；接受", "The city underwent great changes.", "这座城市经历了巨大变化。"],
    ["undermine", "/ˌʌndəˈmaɪn/", "v. 削弱；破坏", "Doubt can undermine confidence.", "怀疑会削弱信心。"],
    ["unify", "/ˈjuːnɪfaɪ/", "v. 统一；使一致", "The plan unifies the team.", "这个计划让团队团结起来。"],
    ["utilize", "/ˈjuːtəlaɪz/", "v. 利用；使用", "Utilize your time wisely.", "明智地利用时间。"],
    ["vague", "/veɪɡ/", "adj. 模糊的；含糊的", "His answer was vague.", "他的回答很含糊。"],
    ["verify", "/ˈverɪfaɪ/", "v. 核实；验证", "Please verify your email.", "请验证你的邮箱。"],
    ["viable", "/ˈvaɪəbl/", "adj. 可行的；能存活的", "Is this a viable option?", "这是一个可行选择吗？"],
    ["vigorous", "/ˈvɪɡərəs/", "adj. 有力的；精力充沛的", "She took a vigorous walk.", "她快步走了一圈。"],
    ["vulnerable", "/ˈvʌlnərəbl/", "adj. 脆弱的；易受伤害的", "The system is vulnerable to attack.", "系统容易受到攻击。"],
    ["warrant", "/ˈwɒrənt/", "v./n. 使有必要；授权", "The situation warrants attention.", "这种情况值得关注。"],
    ["whereas", "/ˌweərˈæz/", "conj. 然而；鉴于", "He likes tea, whereas she prefers coffee.", "他喜欢茶，而她更喜欢咖啡。"]
  ].map(W);

  var LISTS = { cet4: CET4, cet6: CET6 };
  var LEVEL_NAME = { cet4: "CET-4 四级", cet6: "CET-6 六级" };

  var DEFAULT_AVATAR = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" shape-rendering="crispEdges">' +
    '<rect width="16" height="16" fill="#dff4ff"/>' +
    '<rect x="3" y="5" width="10" height="7" fill="#ffffff"/>' +
    '<rect x="3" y="4" width="2" height="2" fill="#ffffff"/><rect x="5" y="3" width="2" height="2" fill="#ffffff"/>' +
    '<rect x="9" y="3" width="2" height="2" fill="#ffffff"/><rect x="11" y="4" width="2" height="2" fill="#ffffff"/>' +
    '<rect x="5" y="7" width="1" height="2" fill="#2f6ca0"/><rect x="10" y="7" width="1" height="2" fill="#2f6ca0"/>' +
    '<rect x="4" y="9" width="2" height="1" fill="#f7a8c8"/><rect x="10" y="9" width="2" height="1" fill="#f7a8c8"/>' +
    '<rect x="7" y="9" width="2" height="1" fill="#2f6ca0"/>' +
    '<rect x="1" y="12" width="14" height="2" fill="#bfe8fb"/>' +
    '</svg>'
  );

  var DEFAULTS = {
    level: "cet4",
    goal: 20,
    done: {},
    cursor: { cet4: 0, cet6: 0 },
    today: null,
    avatar: "",
    pname: "",
    quotes: [],
    supervise: true,
    sound: true
  };
  var state = load();
  var revealed = false;
  var lastCardKey = "";
  var quoteIdx = 0;
  var toastTimer = null;
  var sysFlashUntil = 0;
  var built = false;
  var spell = { on: false, list: [], idx: 0, right: 0, checked: false, ok: false, finished: false };

  function load() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { s = {}; }
    var out = clone(DEFAULTS);
    Object.keys(out).forEach(function (k) { if (s[k] !== undefined) out[k] = s[k]; });
    if (!out.done || typeof out.done !== "object") out.done = {};
    if (!out.cursor) out.cursor = { cet4: 0, cet6: 0 };
    if (!out.today || typeof out.today !== "object") out.today = null;
    return out;
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function ensureToday() {
    var k = todayKey();
    if (!state.today || state.today.date !== k) {
      state.today = {
        date: k,
        goal: state.goal,
        plan: [],
        idx: 0,
        learned: [],
        started: false,
        done: !!state.done[k]
      };
      save();
    }
    if (state.today.done) state.done[k] = true;
  }
  function stats() {
    var total = Object.keys(state.done || {}).length;
    var d = new Date();
    if (!state.done[todayKey()]) d.setDate(d.getDate() - 1);
    var streak = 0;
    while (true) {
      var k = d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2);
      if (!state.done[k]) break;
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return { total: total, streak: streak };
  }
  function list() { return LISTS[state.level] || CET4; }
  function partnerName() {
    if (state.pname) return state.pname;
    var n = $("name-partner");
    if (n) {
      var t = String(n.textContent || "").replace(/^@/, "").trim();
      if (t && t !== "TA") return t;
    }
    return "TA";
  }
  function partnerAvatar() {
    if (state.avatar) return state.avatar;
    var img = $("avatar-partner");
    if (img && img.src) return img.src;
    return DEFAULT_AVATAR;
  }
  function ensurePlan() {
    var t = state.today;
    if (!t) return;
    var l = list();
    if (!l.length) return;
    if (!t.plan || !t.plan.length) {
      t.plan = [];
      var start = Number(state.cursor[state.level]) || 0;
      for (var i = 0; i < t.goal; i++) t.plan.push((start + i) % l.length);
      state.cursor[state.level] = (start + t.goal) % l.length;
    }
    while (t.idx >= t.plan.length) {
      var next = Number(state.cursor[state.level]) || 0;
      t.plan.push(next % l.length);
      state.cursor[state.level] = (next + 1) % l.length;
    }
  }
  function currentWord() {
    if (!state.today) return null;
    var l = list();
    var idx = state.today.plan[state.today.idx];
    return l[idx % l.length] || l[0];
  }
  function learnedCount() { return (state.today && state.today.learned) ? state.today.learned.length : 0; }
  function goalCount() { return state.today ? Number(state.today.goal) || state.goal : state.goal; }

  function buildView() {
    if ($("view-words")) return;
    var v = document.createElement("div");
    v.className = "view wd-view";
    v.id = "view-words";
    v.innerHTML =
      '<div class="v-head wd-head">' +
        '<button class="back-btn" id="wd-back" type="button" aria-label="返回"><svg class="icon"><use xlink:href="#i-back"/></svg></button>' +
        '<div class="v-title">单词打卡</div>' +
        '<button class="wd-more" id="wd-more" type="button" aria-label="设置">•••</button>' +
      '</div>' +
      '<div class="v-body wd-body">' +
        '<div class="wd-goalbar">' +
          '<div class="wd-pixelgroup" id="wd-levelbar"><button type="button" data-wd-level="cet4">四级</button><button type="button" data-wd-level="cet6">六级</button></div>' +
          '<div class="wd-pixelgroup" id="wd-goalbar"><span class="wd-glabel">每日</span><button type="button" data-wd-goal="10">10</button><button type="button" data-wd-goal="20">20</button><button type="button" data-wd-goal="30">30</button><button type="button" data-wd-goal="50">50</button></div>' +
        '</div>' +
        '<div class="wd-console" id="wd-console">' +
          '<div class="wd-screen">' +
            '<div class="wd-stars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
            '<div class="wd-sysline" id="wd-sysline">系统 · 今日目标 20 词</div>' +
            '<div class="wd-scene">' +
              '<div class="wd-partner">' +
                '<button class="wd-bubble" id="wd-bubble" type="button">今天也要背单词呀</button>' +
                '<div class="wd-avwrap"><img id="wd-avatar" alt="TA 的像素小人"></div>' +
                '<div class="wd-pname" id="wd-pname">TA</div>' +
              '</div>' +
              '<div class="wd-stats">' +
                '<div class="wd-statrow"><b id="wd-today">0/20</b><span>今日进度</span></div>' +
                '<div class="wd-statrow"><b id="wd-streak">0</b><span>连续天数</span></div>' +
                '<div class="wd-statrow"><b id="wd-total">0</b><span>累计天数</span></div>' +
                '<div class="wd-bar"><i id="wd-bar"></i></div>' +
              '</div>' +
            '</div>' +
            '<div class="wd-study">' +
              '<div class="wd-idle" id="wd-idle"><div class="wd-idle-star">✦</div><div class="wd-idle-t" id="wd-idle-t">今天还没开始</div><div class="wd-idle-s" id="wd-idle-s">20 个单词在等你</div></div>' +
              '<div class="wd-card" id="wd-card" hidden>' +
                '<div class="wd-word" id="wd-word"></div>' +
                '<div class="wd-phon" id="wd-phon"></div>' +
                '<button class="wd-reveal" id="wd-reveal" type="button">点一下看释义</button>' +
                '<div class="wd-def" id="wd-def" hidden></div>' +
                '<div class="wd-ex" id="wd-ex" hidden></div>' +
                '<div class="wd-acts" id="wd-acts" hidden><button class="wd-again" id="wd-again" type="button">还不熟</button><button class="wd-know" id="wd-know" type="button">记住了</button></div>' +
              '</div>' +
              '<div class="wd-spell" id="wd-spell" hidden>' +
                '<div class="wd-spell-top"><span id="wd-spell-count">1 / 10</span><span id="wd-spell-score">拼对 0</span></div>' +
                '<div class="wd-spell-def" id="wd-spell-def"></div>' +
                '<div class="wd-spell-phon" id="wd-spell-phon"></div>' +
                '<input class="wd-spell-input" id="wd-spell-input" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="拼出这个单词">' +
                '<div class="wd-spell-fb" id="wd-spell-fb" hidden></div>' +
                '<div class="wd-spell-acts"><button class="wd-spell-btn" id="wd-spell-check" type="button">检查</button><button class="wd-spell-btn" id="wd-spell-next" type="button" hidden>下一个</button><button class="wd-spell-btn ghost" id="wd-spell-exit" type="button" hidden>结束</button></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div class="wd-deck">' +
            '<div class="wd-dpad" aria-hidden="true"><i class="u"></i><i class="l"></i><i class="c"></i><i class="r"></i><i class="d"></i></div>' +
            '<button class="wd-start" id="wd-start" type="button"><small>PRESS START</small><b>开始今日打卡</b></button>' +
            '<div class="wd-knobs" aria-hidden="true"><i class="pink"></i><i class="yellow"></i></div>' +
          '</div>' +
          '<div class="wd-charm" aria-hidden="true"><i></i></div>' +
        '</div>' +
        '<div class="wd-foot">点右上角 ••• 换词库 / 导入 TA 的像素小人</div>' +
      '</div>' +
      '<div class="wd-clear" id="wd-clear" hidden><div class="wd-clear-card"><div class="wd-clear-stars">✦ ✦ ✦</div><div class="wd-clear-t">今日通关</div><div class="wd-clear-s" id="wd-clear-s"></div><div class="wd-clear-acts"><button class="wd-clear-btn primary" id="wd-clear-spell" type="button">随机拼写</button><button class="wd-clear-btn ghost" id="wd-clear-close" type="button">收下</button></div></div></div>';
    var host = $("app") || document.body;
    host.appendChild(v);

    var sh = document.createElement("div");
    sh.className = "wd-sheet";
    sh.id = "wd-sheet";
    sh.innerHTML =
      '<div class="wd-sheet-card">' +
        '<div class="wd-sheet-grip"></div>' +
        '<div class="wd-sheet-title">单词打卡设置</div>' +
        '<div class="wd-sheet-sec">词库</div>' +
        '<div class="wd-pixelgroup wd-sheet-group" id="wd-sheet-level"><button type="button" data-wd-slevel="cet4">四级 CET-4</button><button type="button" data-wd-slevel="cet6">六级 CET-6</button></div>' +
        '<div class="wd-sheet-sec">每日目标</div>' +
        '<div class="wd-pixelgroup wd-sheet-group" id="wd-sheet-goal"><button type="button" data-wd-sgoal="10">10</button><button type="button" data-wd-sgoal="20">20</button><button type="button" data-wd-sgoal="30">30</button><button type="button" data-wd-sgoal="50">50</button></div>' +
        '<div class="wd-sheet-sec">TA 监督</div>' +
        '<div class="wd-setrow"><span>监督我背单词</span><button class="switch" id="wd-sup" type="button"></button></div>' +
        '<div class="wd-setrow"><span>TA 的称呼</span><input class="wd-input" id="wd-pname-in" maxlength="12" placeholder="TA"></div>' +
        '<div class="wd-setrow"><span>TA 的像素小人</span><span class="wd-setbtns"><button class="small-btn" id="wd-av-import" type="button">导入</button><button class="small-btn ghost" id="wd-av-reset" type="button">默认</button></span></div>' +
        '<div class="wd-avrow"><img id="wd-av-prev" alt="头像预览"><span>头像会放在屏幕左侧，旁边就是进度和天数。</span></div>' +
        '<div class="wd-sheet-sec">头顶语录</div>' +
        '<div class="wd-sheet-note">每行一条；可以用 {left} 剩余、{streak} 连续天数、{goal} 今日目标。</div>' +
        '<textarea class="wd-quotes" id="wd-quotes" rows="4" placeholder="今天也要背单词呀。&#10;我在这儿看着你，别偷懒。"></textarea>' +
        '<button class="small-btn wd-save" id="wd-quotes-save" type="button">保存语录</button>' +
        '<div class="wd-setrow"><span>通关提示音</span><button class="small-btn ghost" id="wd-sound" type="button">试听</button></div>' +
        '<button class="wd-sheet-done" id="wd-sheet-done" type="button">完成</button>' +
        '<input type="file" accept="image/*" id="wd-av-file" hidden>' +
      '</div>';
    document.body.appendChild(sh);
  }

  function activeChip(container, attr, value) {
    if (!container) return;
    Array.prototype.slice.call(container.querySelectorAll("[" + attr + "]")).forEach(function (b) {
      b.classList.toggle("on", b.getAttribute(attr) === String(value));
    });
  }
  function renderStats() {
    var t = state.today;
    var goal = goalCount();
    var learned = learnedCount();
    var st = stats();
    if ($("wd-today")) $("wd-today").textContent = learned + "/" + goal;
    if ($("wd-streak")) $("wd-streak").textContent = st.streak;
    if ($("wd-total")) $("wd-total").textContent = st.total;
    if ($("wd-bar")) $("wd-bar").style.width = Math.min(100, Math.round(learned / Math.max(1, goal) * 100)) + "%";
    activeChip($("wd-levelbar"), "data-wd-level", state.level);
    activeChip($("wd-goalbar"), "data-wd-goal", goal);
    activeChip($("wd-sheet-level"), "data-wd-slevel", state.level);
    activeChip($("wd-sheet-goal"), "data-wd-sgoal", goal);
  }
  function sysText() {
    var t = state.today;
    var learned = learnedCount();
    var goal = goalCount();
    var left = Math.max(0, goal - learned);
    var st = stats();
    if (Date.now() < sysFlashUntil) return $("wd-sysline") ? $("wd-sysline").textContent : "";
    if (!state.supervise) return "系统 · TA 监督已关闭";
    if (t && t.done) return "系统 · 今日通关 · 连续 " + st.streak + " 天";
    if (t && t.started) return "系统 · 还差 " + left + " 个 · 连续 " + st.streak + " 天";
    return "系统 · 今日目标 " + goal + " 词 · " + LEVEL_NAME[state.level];
  }
  function quotePool() {
    var t = state.today;
    var learned = learnedCount();
    var goal = goalCount();
    var st = stats();
    var left = Math.max(0, goal - learned);
    var custom = (state.quotes || []).filter(function (x) { return String(x || "").trim(); });
    var pool = custom.length ? custom.slice() : [
      "今天也要背单词呀。",
      "我在这儿看着你，别偷懒。",
      "背完这组，就陪你玩。",
      "你已经连续 {streak} 天了。",
      "还差 {left} 个，加油。",
      "背一个，就离四六级近一点。"
    ];
    if (!custom.length) {
      if (t && t.done) pool = ["今日通关，抱一下。", "说好的，背完就陪你。", "连续 {streak} 天了，好厉害。"];
      else if (t && t.started) pool.unshift("还差 {left} 个，我数着呢。");
    }
    return pool.map(function (x) {
      return String(x).replace(/\{left\}/g, left).replace(/\{streak\}/g, st.streak).replace(/\{total\}/g, st.total).replace(/\{goal\}/g, goal);
    });
  }
  function renderBubble() {
    if (!$("wd-bubble")) return;
    var pool = quotePool();
    var q = pool[quoteIdx % pool.length] || "今天也要背单词呀。";
    $("wd-bubble").textContent = q;
    $("wd-avatar").src = partnerAvatar();
    $("wd-avatar").style.imageRendering = "pixelated";
    if ($("wd-pname")) $("wd-pname").textContent = partnerName();
    if ($("wd-av-prev")) $("wd-av-prev").src = partnerAvatar();
  }
  function renderCard() {
    var t = state.today;
    var card = $("wd-card"), idle = $("wd-idle");
    if (!card || !idle) return;
    if (spell.on) { card.hidden = true; idle.hidden = true; return; }
    var study = t && t.started && !t.done;
    card.hidden = !study;
    idle.hidden = study;
    if (!study) {
      var st = stats();
      if (t && t.done) {
        $("wd-idle-t").textContent = "今日已通关";
        $("wd-idle-s").textContent = "连续 " + st.streak + " 天，明天见";
      } else {
        $("wd-idle-t").textContent = "今天还没开始";
        $("wd-idle-s").textContent = goalCount() + " 个单词在等你";
      }
      return;
    }
    ensurePlan();
    var w = currentWord();
    if (!w) return;
    var key = t.date + "|" + t.idx + "|" + w.w;
    if (key !== lastCardKey) { lastCardKey = key; revealed = false; }
    $("wd-word").textContent = w.w;
    $("wd-phon").textContent = w.p;
    $("wd-def").textContent = w.d;
    $("wd-ex").textContent = w.e + "  " + w.t;
    $("wd-reveal").hidden = revealed;
    $("wd-def").hidden = !revealed;
    $("wd-ex").hidden = !revealed;
    $("wd-acts").hidden = !revealed;
  }
  function renderStart() {
    var b = $("wd-start");
    if (!b) return;
    var t = state.today;
    if (t && t.done) {
      b.innerHTML = '<small>SPELL</small><b>随机拼写</b>';
    } else if (t && t.started) {
      b.innerHTML = '<small>CONTINUE</small><b>继续背 · ' + learnedCount() + '/' + goalCount() + '</b>';
    } else {
      b.innerHTML = '<small>PRESS START</small><b>开始今日打卡</b>';
    }
  }
  function render() {
    ensureToday();
    var t = state.today;
    if (t && t.started && !t.done) ensurePlan();
    renderStats();
    renderBubble();
    renderCard();
    renderSpell();
    renderStart();
    if ($("wd-sysline")) $("wd-sysline").textContent = sysText();
    if ($("wd-sup")) $("wd-sup").classList.toggle("on", !!state.supervise);
    if ($("wd-pname-in") && document.activeElement !== $("wd-pname-in")) $("wd-pname-in").value = state.pname || "";
    if ($("wd-quotes") && document.activeElement !== $("wd-quotes")) {
      $("wd-quotes").value = (state.quotes && state.quotes.length ? state.quotes : [
        "今天也要背单词呀。",
        "我在这儿看着你，别偷懒。",
        "背完这组，就陪你玩。",
        "还差 {left} 个，加油。"
      ]).join("\n");
    }
  }

  function toast(txt) {
    var el = $("wd-sysline");
    if (!el) return;
    el.textContent = String(txt || "");
    el.classList.add("flash");
    sysFlashUntil = Date.now() + 2800;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      sysFlashUntil = 0;
      if (el) { el.classList.remove("flash"); el.textContent = sysText(); }
    }, 2800);
  }
  function chime(force) {
    if (!force && !state.sound) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      var ac = new AC();
      var t = ac.currentTime;
      [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain();
        o.type = "square";
        o.frequency.value = f;
        var at = t + i * 0.11;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.linearRampToValueAtTime(0.13, at + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, at + 0.14);
        o.connect(g).connect(ac.destination);
        o.start(at); o.stop(at + 0.16);
      });
      setTimeout(function () { try { ac.close(); } catch (e) {} }, 900);
    } catch (e) {}
  }
  function shuffleArr(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  function spellPool() {
    var t = state.today, l = list(), seen = {}, out = [];
    ((t && t.learned) || []).forEach(function (name) {
      if (seen[name]) return;
      seen[name] = 1;
      for (var i = 0; i < l.length; i++) { if (l[i].w === name) { out.push(l[i]); break; } }
    });
    return out.length >= 4 ? out : l.slice();
  }
  function startSpell() {
    var t = state.today;
    if (!t) return;
    if (!t.done) { toast("今日背完后再来拼写"); return; }
    var pool = shuffleArr(spellPool().slice());
    spell.list = pool.slice(0, Math.min(10, pool.length));
    spell.idx = 0; spell.right = 0; spell.checked = false; spell.ok = false; spell.finished = false; spell.on = true;
    var c = $("wd-clear"); if (c) c.hidden = true;
    renderSpell();
    setTimeout(function () {
      var i = $("wd-spell-input");
      if (i && !i.hidden) { try { i.focus({ preventScroll: true }); } catch (e) { try { i.focus(); } catch (e2) {} } }
    }, 80);
  }
  function renderSpell() {
    var box = $("wd-spell");
    if (!box) return;
    box.hidden = !spell.on;
    if (!spell.on) return;
    var card = $("wd-card"), idle = $("wd-idle");
    if (card) card.hidden = true;
    if (idle) idle.hidden = true;
    var total = spell.list.length || 10;
    var inp = $("wd-spell-input"), chk = $("wd-spell-check"), nxt = $("wd-spell-next"), ex = $("wd-spell-exit"), fb = $("wd-spell-fb");
    if (spell.finished) {
      $("wd-spell-count").textContent = "完成";
      $("wd-spell-score").textContent = "拼对 " + spell.right + "/" + total;
      $("wd-spell-def").textContent = "这一组拼完了";
      $("wd-spell-phon").textContent = "再来一组会重新随机";
      if (inp) inp.hidden = true;
      if (chk) chk.hidden = true;
      if (nxt) { nxt.hidden = false; nxt.textContent = "再来一组"; }
      if (ex) ex.hidden = false;
      if (fb) { fb.hidden = false; fb.className = "wd-spell-fb " + (spell.right === total ? "ok" : "bad"); fb.textContent = spell.right === total ? "全对，太稳了。" : "错的再看一眼就记住了。"; }
      return;
    }
    var w = spell.list[spell.idx] || spell.list[0];
    if (!w) return;
    $("wd-spell-count").textContent = (spell.idx + 1) + " / " + total;
    $("wd-spell-score").textContent = "拼对 " + spell.right;
    $("wd-spell-def").textContent = w.d;
    $("wd-spell-phon").textContent = w.p;
    if (inp) { inp.hidden = false; inp.disabled = spell.checked; if (!spell.checked) inp.value = ""; }
    if (chk) chk.hidden = spell.checked;
    if (nxt) { nxt.hidden = !spell.checked; nxt.textContent = spell.idx + 1 >= total ? "看结果" : "下一个"; }
    if (ex) ex.hidden = true;
    if (fb) {
      fb.hidden = !spell.checked;
      fb.className = "wd-spell-fb " + (spell.ok ? "ok" : "bad");
      fb.textContent = spell.checked ? (spell.ok ? "✓ 拼对了" : "✗ 正确拼写：" + w.w) : "";
    }
  }
  function checkSpell() {
    if (!spell.on || spell.finished || spell.checked) return;
    var w = spell.list[spell.idx];
    if (!w) return;
    var inp = $("wd-spell-input");
    var v = String(inp ? inp.value : "").trim().toLowerCase();
    var fb = $("wd-spell-fb");
    if (!v) {
      if (fb) { fb.hidden = false; fb.className = "wd-spell-fb bad"; fb.textContent = "先拼一下再检查"; }
      return;
    }
    spell.checked = true;
    spell.ok = v === String(w.w).toLowerCase();
    if (spell.ok) spell.right++;
    renderSpell();
  }
  function nextSpell() {
    if (!spell.on) return;
    if (spell.finished) { startSpell(); return; }
    if (!spell.checked) return;
    spell.idx++;
    spell.checked = false;
    spell.ok = false;
    if (spell.idx >= spell.list.length) spell.finished = true;
    renderSpell();
  }
  function exitSpell() {
    spell.on = false;
    spell.finished = false;
    render();
  }
  function showClear() {
    var el = $("wd-clear");
    if (!el) return;
    var st = stats();
    if ($("wd-clear-s")) $("wd-clear-s").textContent = goalCount() + " 个单词 · 连续 " + st.streak + " 天";
    el.hidden = false;
  }
  function start() {
    ensureToday();
    var t = state.today;
    if (t.done) { startSpell(); return; }
    if (!t.plan.length) { t.goal = state.goal; ensurePlan(); }
    t.started = true;
    save();
    render();
    if (state.supervise) toast(partnerName() + "：开始吧，我陪你。");
  }
  function reveal() {
    revealed = true;
    renderCard();
  }
  function know() {
    var t = state.today;
    if (!t || !t.started || t.done) return;
    var w = currentWord();
    if (!w) return;
    if (t.learned.indexOf(w.w) < 0) t.learned.push(w.w);
    t.idx++;
    ensurePlan();
    save();
    if (t.learned.length >= t.goal) {
      t.done = true;
      state.done[t.date] = true;
      save();
      render();
      showClear();
      chime(false);
      if (state.supervise) toast(partnerName() + "：通关！说好的，陪你玩。");
      return;
    }
    render();
    if (state.supervise && t.learned.length % 5 === 0) toast(partnerName() + "：已经 " + t.learned.length + " 个了，继续。");
  }
  function again() {
    var t = state.today;
    if (!t || !t.started || t.done) return;
    t.plan.push(t.plan[t.idx]);
    t.idx++;
    ensurePlan();
    save();
    render();
    if (state.supervise) toast(partnerName() + "：不熟就再来一次。");
  }
  function setLevel(level) {
    if (!LISTS[level]) return;
    var t = state.today;
    if (t && t.started && !t.done && learnedCount() > 0) { toast("今天先背完这组，明天再换词库"); return; }
    state.level = level;
    if (t) { t.plan = []; t.idx = 0; t.learned = []; t.started = false; t.goal = state.goal; t.done = !!state.done[t.date]; }
    quoteIdx = 0;
    save(); render();
  }
  function setGoal(goal) {
    goal = parseInt(goal, 10) || 20;
    var t = state.today;
    if (t && t.started && !t.done && learnedCount() > 0) { toast("今天先按原目标背完，明天再改"); return; }
    state.goal = goal;
    if (t) {
      if (t.done) { toast("明天按 " + goal + " 个开始"); }
      else { t.goal = goal; t.plan = []; t.idx = 0; t.learned = []; t.started = false; }
    }
    save(); render();
  }
  function pixelate(data, size, cb) {
    try {
      var img = new Image();
      img.onload = function () {
        try {
          var s = Math.min(img.width, img.height);
          var c = document.createElement("canvas");
          c.width = c.height = size;
          var ctx = c.getContext("2d");
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size);
          cb(c.toDataURL("image/png"));
        } catch (e) { cb(data); }
      };
      img.onerror = function () { cb(data); };
      img.src = data;
    } catch (e) { cb(data); }
  }
  function importAvatar() {
    function use(data) {
      pixelate(data, 56, function (out) { state.avatar = out; save(); render(); toast("TA 的像素小人已换好"); });
    }
    if (typeof window.__pickLocalFile === "function") {
      try { window.__pickLocalFile("image/*", function (files) { var f = files && files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { use(String(rd.result || "")); }; rd.readAsDataURL(f); }); return; } catch (e) {}
    }
    var inp = $("wd-av-file");
    if (!inp) return;
    inp.value = "";
    inp.onchange = function () { var f = inp.files && inp.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { use(String(rd.result || "")); }; rd.readAsDataURL(f); };
    inp.click();
  }
  function openSheet() {
    var sh = $("wd-sheet");
    if (!sh) return;
    render();
    sh.classList.add("show");
  }
  function closeSheet() { var sh = $("wd-sheet"); if (sh) sh.classList.remove("show"); }
  function bind() {
    if (built) return;
    built = true;
    var v = $("view-words");
    if (!$("wd-back")) return;

    $("wd-back").addEventListener("click", function () { try { window.showView("view-me"); } catch (e) {} });
    $("wd-more").addEventListener("click", openSheet);
    $("wd-start").addEventListener("click", start);
    $("wd-reveal").addEventListener("click", reveal);
    $("wd-know").addEventListener("click", know);
    $("wd-again").addEventListener("click", again);
    $("wd-bubble").addEventListener("click", function () { quoteIdx++; renderBubble(); });
    $("wd-clear-close").addEventListener("click", function () { var el = $("wd-clear"); if (el) el.hidden = true; });
    $("wd-clear-spell").addEventListener("click", startSpell);
    $("wd-spell-check").addEventListener("click", checkSpell);
    $("wd-spell-next").addEventListener("click", nextSpell);
    $("wd-spell-exit").addEventListener("click", exitSpell);
    $("wd-spell-input").addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      e.preventDefault();
      if (spell.checked) nextSpell(); else checkSpell();
    });
    $("wd-card").addEventListener("click", function (e) { if (e.target.closest("button")) return; if (!revealed) reveal(); });

    Array.prototype.slice.call(v.querySelectorAll("[data-wd-level]")).forEach(function (b) {
      b.addEventListener("click", function () { setLevel(b.getAttribute("data-wd-level")); });
    });
    Array.prototype.slice.call(v.querySelectorAll("[data-wd-goal]")).forEach(function (b) {
      b.addEventListener("click", function () { setGoal(b.getAttribute("data-wd-goal")); });
    });

    var sh = $("wd-sheet");
    sh.addEventListener("click", function (e) { if (e.target === sh) closeSheet(); });
    $("wd-sheet-done").addEventListener("click", closeSheet);
    Array.prototype.slice.call(sh.querySelectorAll("[data-wd-slevel]")).forEach(function (b) {
      b.addEventListener("click", function () { setLevel(b.getAttribute("data-wd-slevel")); });
    });
    Array.prototype.slice.call(sh.querySelectorAll("[data-wd-sgoal]")).forEach(function (b) {
      b.addEventListener("click", function () { setGoal(b.getAttribute("data-wd-sgoal")); });
    });
    $("wd-sup").addEventListener("click", function () {
      state.supervise = !state.supervise; save(); render();
      toast(state.supervise ? partnerName() + "：我会盯着你的。" : "TA 监督已关闭");
    });
    if ($("wd-pname-in")) $("wd-pname-in").addEventListener("input", function () {
      state.pname = $("wd-pname-in").value.trim().slice(0, 12); save(); renderBubble();
    });
    $("wd-av-import").addEventListener("click", importAvatar);
    $("wd-av-reset").addEventListener("click", function () { state.avatar = ""; save(); render(); toast("已恢复默认像素小人"); });
    $("wd-quotes-save").addEventListener("click", function () {
      var lines = String($("wd-quotes").value || "").split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 12);
      state.quotes = lines; quoteIdx = 0; save(); render(); toast("头顶语录已保存");
    });
    $("wd-sound").addEventListener("click", function () { chime(true); toast("试听通关提示音"); });

    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && $("view-words") && $("view-words").classList.contains("open")) { ensureToday(); render(); }
    });
  }

  function openApp() {
    buildView();
    bind();
    ensureToday();
    render();
    try { if (typeof window.showView === "function") window.showView("view-words"); else $("view-words").classList.add("open"); } catch (e) {}
    setTimeout(function () {
      ensureToday(); render();
      if (state.supervise && state.today && !state.today.done && goalCount() > learnedCount()) {
        toast(partnerName() + "：今天还差 " + (goalCount() - learnedCount()) + " 个，我盯着你。");
      }
    }, 420);
  }

  function bindTile() {
    var b = $("me-nav-words");
    if (!b || b.getAttribute("data-wd-tile") === "1") return;
    b.setAttribute("data-wd-tile", "1");
    b.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation(); openApp();
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () { buildView(); bind(); bindTile(); });
  } else {
    buildView(); bind(); bindTile();
  }
  setTimeout(function () { buildView(); bind(); bindTile(); }, 1200);
})();


};
(function(){var f=window.__e11BootWords;if(window.requestIdleCallback)requestIdleCallback(f,{timeout:2400});else setTimeout(f,1700);})();
