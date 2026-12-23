# Turning on "Ask about your pet"

The chat stays hidden on the live site until these steps are done. Never put the AI key in the website code, in GitHub, or in a chat message.

## 1. Get an AI key and set a spending limit
1. Sign in at https://platform.claude.com (a Claude Console account, separate from claude.ai) and add credits.
2. In the Console's limits settings, set a **monthly spending limit**.
3. Create an API key and keep it private.

## 2. Create the message counter
In Supabase, open **SQL Editor → New query**, paste everything from `supabase/chat.sql`, and press **Run**.

## 3. Put the backend online
Run these in the project folder. Your project ref is the first part of your Supabase URL (`https://<project-ref>.supabase.co`).

    npx supabase login
    npx supabase functions deploy pet-chat --use-api --project-ref <project-ref>

Then in Supabase, open **Edge Functions → Secrets** and add a secret named `ANTHROPIC_API_KEY` with your key as the value.

Optional secrets:

| Name | What it does | If not set |
| --- | --- | --- |
| `CHAT_VISITOR_DAILY_LIMIT` | messages per visitor per day | 20 |
| `CHAT_SITE_DAILY_LIMIT` | messages per day for the whole site | 300 |
| `CHAT_MODEL` | which Claude model answers | `claude-opus-5-6` |

## 4. Test with real answers before launch
With the AI key set on your computer as `ANTHROPIC_API_KEY`:

    npm run chat:test -- --live

This asks 22 questions (10 are emergencies) and prints the answers. Read them all. It costs a small amount.

## 5. Show the chat on the live site
In GitHub, open **Settings → Secrets and variables → Actions → Variables**, add `VITE_PET_CHAT` with the value `on`, and run the deploy again.
To hide the chat later, delete that variable and deploy again.

## After changing pet profiles
Run `npm run chat:profiles`, then deploy the function again (step 3).
