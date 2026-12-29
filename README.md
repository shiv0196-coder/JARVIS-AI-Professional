# JARVIS AI – Professional Starter

A local Flask + OpenAI assistant with a browser dashboard, browser voice input/output, and an optional desktop window.

## Requirements
- Windows 10/11
- Python 3.11 or 3.12 recommended
- VS Code
- An OpenAI API key with API billing/credits enabled
- Microsoft Edge or Google Chrome for browser speech recognition

## Setup (PowerShell in VS Code)

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
```

Open `.env` and replace `paste_your_api_key_here` with your API key. Do not share this file or upload it to GitHub.

## Start website mode

```powershell
python app.py
```

Open http://127.0.0.1:5000 in Edge or Chrome.

## Start desktop mode

Stop the website server with Ctrl+C, then run:

```powershell
python desktop.py
```

The desktop window and website use the same local Flask backend. The website is available only on your own computer by default.

## Voice
Click the microphone button and allow microphone permission. Speak in English. Browser speech recognition availability varies by browser and system. The assistant speaks replies using browser text-to-speech. Voice input/output in this starter uses browser capabilities, not a custom wake-word listener.

## Configuration
In `.env`:
- `OPENAI_API_KEY` – your private API key
- `OPENAI_MODEL` – model available to your API account; default is `gpt-6.3-astra`

If the default model is not enabled for your account, change it to a model shown as available in your API dashboard.

## Troubleshooting
- `ModuleNotFoundError`: activate `.venv`, then run `pip install -r requirements.txt`.
- API key error: check `.env` spelling and restart the app after editing.
- Model unavailable: change `OPENAI_MODEL` to an enabled model.
- Billing/quota error: check API billing and usage limits.
- Microphone unavailable: use Edge/Chrome, allow microphone permission, and check Windows microphone privacy settings.
- Port 5000 busy: close the other JARVIS server window before launching again.

## Security notes
This starter answers questions but does not execute arbitrary computer commands. Keep the server bound to `127.0.0.1`. Do not expose it to the public internet. Later computer-control features should use a strict allowlist and ask for confirmation before changing files, sending messages, installing software, or running commands.
