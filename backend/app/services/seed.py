import logging

from sqlalchemy.orm import Session

from app.core.security import get_password_hash
from app.models.content import BudgetPlan, FraudCase, LearningResource
from app.models.question import Question, QuestionOption
from app.models.user import User

logger = logging.getLogger(__name__)


SEED_QUESTIONS = [
    {
        "category": "储蓄与预算",
        "title": "以下哪种方式最适合建立紧急备用金？",
        "options": [
            ("全部购买高风险股票", False),
            ("放在流动性高的储蓄账户", True),
            ("全部投入长期封闭基金", False),
            ("用于短期高杠杆交易", False),
        ],
    },
    {
        "category": "风险认知",
        "title": "在投资中，“高收益”通常意味着什么？",
        "options": [
            ("更低风险", False),
            ("更高风险", True),
            ("更短锁定期", False),
            ("本金绝对安全", False),
        ],
    },
    {
        "category": "防诈骗",
        "title": "遇到“保本保收益”且催促立刻转账的理财推荐，正确做法是？",
        "options": [
            ("立即转账抢名额", False),
            ("先核实机构资质并拒绝私下转账", True),
            ("借钱也要买", False),
            ("让朋友代签合同", False),
        ],
    },
    {
        "category": "预算管理",
        "title": "制定月度预算时，优先顺序更合理的是？",
        "options": [
            ("先娱乐消费，再考虑储蓄", False),
            ("先固定支出和储蓄，再安排可选消费", True),
            ("全部用于投资", False),
            ("完全不做预算", False),
        ],
    },
    {
        "category": "通胀",
        "title": "通货膨胀上升时，同样金额现金的购买力通常会怎样？",
        "options": [
            ("提升", False),
            ("下降", True),
            ("不变", False),
            ("先升后降且固定", False),
        ],
    },
    {
        "category": "贷款",
        "title": "关于信用卡最低还款，下列说法正确的是？",
        "options": [
            ("等于免息", False),
            ("会产生额外利息成本", True),
            ("会自动清零欠款", False),
            ("比全额还款更省钱", False),
        ],
    },
    {
        "category": "保险",
        "title": "购买保险时更合理的原则是？",
        "options": [
            ("只看销售话术", False),
            ("先明确保障需求再比较条款", True),
            ("价格越高越好", False),
            ("完全不看等待期和免责条款", False),
        ],
    },
    {
        "category": "资产配置",
        "title": "分散投资的主要目的是什么？",
        "options": [
            ("提高单一资产收益波动", False),
            ("降低整体组合风险", True),
            ("避免任何损失", False),
            ("保证短期翻倍", False),
        ],
    },
    {
        "category": "税务基础",
        "title": "个人理财中关注税务的意义是？",
        "options": [
            ("帮助合法优化净收益", True),
            ("可以完全不缴税", False),
            ("只对企业有用", False),
            ("与投资无关", False),
        ],
    },
    {
        "category": "长期规划",
        "title": "以下哪项更符合长期理财思路？",
        "options": [
            ("频繁追涨杀跌", False),
            ("设定目标并定期复盘调整", True),
            ("只依赖他人“内幕消息”", False),
            ("不记录任何财务数据", False),
        ],
    },
]


SEED_RESOURCES = [
    {
        "title": "30分钟学会个人资产负债表",
        "resource_type": "文章",
        "level": "初级",
        "description": "从收入、支出、资产、负债四个维度，建立你的第一份财务体检表。",
        "url": "https://www.gov.cn/",
    },
    {
        "title": "基金定投入门实操",
        "resource_type": "视频",
        "level": "中级",
        "description": "通过真实案例理解定投周期、止盈纪律和风险波动管理。",
        "url": "https://www.cs.com.cn/",
    },
    {
        "title": "家庭保险配置清单模板",
        "resource_type": "模板",
        "level": "中级",
        "description": "按家庭成员和责任阶段进行险种优先级排序，避免重复保障。",
        "url": "https://www.cbirc.gov.cn/",
    },
]


SEED_FRAUD_CASES = [
    {
        "title": "“高收益内部渠道”投资骗局",
        "scam_type": "投资理财诈骗",
        "loss_amount": 128000,
        "warning": "凡是承诺“稳赚不赔”“保本高息”的项目，均应先核验牌照与资金托管账户。",
    },
    {
        "title": "冒充客服退款诈骗",
        "scam_type": "冒充客服",
        "loss_amount": 36000,
        "warning": "退款只走原支付路径，要求远程共享屏幕或验证码转账的一律挂断。",
    },
    {
        "title": "虚假征信修复服务",
        "scam_type": "征信诈骗",
        "loss_amount": 9800,
        "warning": "征信问题只能通过官方渠道依法处理，付费“洗白征信”基本都是骗局。",
    },
]


SEED_BUDGET_PLANS = [
    {
        "name": "稳健起步型",
        "income_range": "月收入 5k-10k",
        "saving_ratio": 25,
        "invest_ratio": 15,
        "consume_ratio": 60,
        "note": "优先建立6个月应急金，再逐步增加权益类投资比例。",
    },
    {
        "name": "家庭平衡型",
        "income_range": "月收入 10k-20k",
        "saving_ratio": 30,
        "invest_ratio": 25,
        "consume_ratio": 45,
        "note": "保障型保险先行，投资采用“指数+固收”组合降低波动。",
    },
    {
        "name": "进阶增长型",
        "income_range": "月收入 20k+",
        "saving_ratio": 25,
        "invest_ratio": 40,
        "consume_ratio": 35,
        "note": "在可承受风险范围内提高长期权益仓位，并定期再平衡。",
    },
]


def seed_database(db: Session) -> None:
    admin = db.query(User).filter(User.email == "admin@tianze.com").first()
    if not admin:
        admin = User(
            email="admin@tianze.com",
            name="系统管理员",
            password_hash=get_password_hash("123456"),
            is_admin=True,
        )
        db.add(admin)
        db.commit()
        logger.info("已初始化管理员账号: admin@tianze.com")

    question_count = db.query(Question).count()
    if question_count == 0:
        for item in SEED_QUESTIONS:
            question = Question(title=item["title"], category=item["category"])
            db.add(question)
            db.flush()

            for index, option in enumerate(item["options"]):
                content, is_correct = option
                db.add(
                    QuestionOption(
                        question_id=question.id,
                        content=content,
                        is_correct=is_correct,
                        sort_order=index,
                    )
                )
        db.commit()
        logger.info("已初始化测评题库，共 %s 题", len(SEED_QUESTIONS))

    if db.query(LearningResource).count() == 0:
        for item in SEED_RESOURCES:
            db.add(LearningResource(**item))
        db.commit()
        logger.info("已初始化学习资源，共 %s 条", len(SEED_RESOURCES))

    if db.query(FraudCase).count() == 0:
        for item in SEED_FRAUD_CASES:
            db.add(FraudCase(**item))
        db.commit()
        logger.info("已初始化防骗案例，共 %s 条", len(SEED_FRAUD_CASES))

    if db.query(BudgetPlan).count() == 0:
        for item in SEED_BUDGET_PLANS:
            db.add(BudgetPlan(**item))
        db.commit()
        logger.info("已初始化预算方案，共 %s 条", len(SEED_BUDGET_PLANS))
