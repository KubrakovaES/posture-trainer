import json, os, random, sys, urllib.request, urllib.parse, datetime

TOKEN = os.environ.get("TELEGRAM_TOKEN", "").strip()
CHAT = os.environ.get("TELEGRAM_CHAT_ID", "").strip()
MODE = os.environ.get("MODE", "remind")
URL = "https://fizika-kubrakova.ru/posture-trainer/"
if not TOKEN:
    sys.exit("Нет секрета TELEGRAM_TOKEN")

def api(method, **params):
    data = urllib.parse.urlencode({k: (json.dumps(v) if isinstance(v, (dict, list)) else v) for k, v in params.items()}).encode()
    with urllib.request.urlopen(f"https://api.telegram.org/bot{TOKEN}/{method}", data=data, timeout=30) as r:
        return json.load(r)

if MODE == "setup":
    ups = api("getUpdates").get("result", [])
    chats = {u["message"]["chat"]["id"] for u in ups if "message" in u}
    if not chats:
        sys.exit("Боту ещё никто не написал — отправьте ему /start")
    for c in chats:
        api("sendMessage", chat_id=c, text=f"Бот подключён. Ваш chat id: {c}\nПередайте это число ассистенту — и напоминания начнут приходить каждый день.")
    print(f"Отправлено в {len(chats)} чат(ов)")
    sys.exit(0)

if not CHAT:
    sys.exit("Нет секрета TELEGRAM_CHAT_ID")

now = datetime.datetime.utcnow() + datetime.timedelta(hours=3)
wd = now.weekday()
by_day = {
    0: ["Понедельник — хороший день для ровной спины.", "Новая неделя, новые баллы."],
    2: ["Середина недели — самое время не сдаваться.", "Половина недели позади. Росток ждёт полива."],
    4: ["Пятница! 10 минут для спины — и можно отдыхать.", "Закрой неделю базовым уровнем."],
    6: ["Воскресенье — подари себе 10 минут заботы.", "Завтра новая неделя. Сегодня — ровная спина."],
}
common = [
    "Не надо хотеть. Надо просто начать с первого упражнения.",
    "Мотивация приходит во время дела, а не до него.",
    "Не идеально, а регулярно.",
    "Пропустила вчера? Главное — не пропустить второй раз подряд.",
    "Твоя шея скажет спасибо.",
    "Росток не обидится, если начнёшь с одного упражнения.",
    "10 минут — и серия дней продолжается.",
    "Маленькие шаги каждый день дают большой результат.",
]
pool = by_day.get(wd, []) + common
phrase = random.choice(pool)
text = f"🌱 Время для спины\n\n{phrase}\n\nБазовый уровень — 10 минут."
api("sendMessage", chat_id=CHAT, text=text,
    reply_markup={"inline_keyboard": [[{"text": "Открыть тренажёр", "url": URL}]]})
print("ok")
