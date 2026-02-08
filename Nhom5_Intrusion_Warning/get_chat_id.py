# get_chat_id.py
import requests
# BOT_TOKEN = "2956692017867766964:nILmHdbYtNPUpTScWniVkucjFIDXgwbeJvipkAZIVYyqyCwFqxbdxFFgMtrkrBTT"
BOT_TOKEN = "1715332543376276635:CHUOGmEprqrTBtLXYaWAGauKlhLXkPsdruvxMLLGdzlWCJEcglmmABtYGshxBGtG"

url = f"https://bot-api.zapps.me/bot{BOT_TOKEN}/getUpdates"
res = requests.get(url)
print(res.text)
