# GymScan

Take a photo of a gym machine and watch how to set it up, how to do the exercise, and which muscles it trains. Runs on iPhone and Android from one Expo codebase.

- **22 machines and free weights**, each with a setup film, an exercise film, a muscle map, steps and common mistakes. The films are inside the app, so they play without a connection.
- **Accounts and questions.** People sign up, answer six short questions, and get a weekly plan built from their goals, experience and any body parts that need care.
- **Safety first.** Every machine lists what can go wrong and how to avoid it. Six high-risk pieces of equipment get a stronger warning, and a gym safety page covers warning signs and the most dangerous mistakes.
- **Guided workouts** with a rest timer, weight log, personal bests, weekly streak, saved machines, and swaps when a machine is busy.
- **Women's track** for glutes, hips and tummy, shown on a woman. It gently steers people towards lifts that fit the goals they chose, and is honest that no exercise removes fat from one spot.

## Run it

```
cd app
npm install
npx expo start
```

Install **Expo Go** on your phone and scan the code. An iPhone works the same way, and you don't need a Mac. The phone and computer must be on the same Wi-Fi.

With no further setup, accounts stay on the phone and the photo step asks "which one looks like yours?" with a picture of each machine.

## Turn on cloud accounts and photo recognition

You need a [Supabase](https://supabase.com) project and an API key from the [Claude Console](https://platform.claude.com).

1. Copy `app/.env.example` to `app/.env.local` and fill in the project URL and its publishable (or anon) key. Never put the secret or service role key there.
2. From the repository root, create the tables, store the API key on the server and deploy:

   ```
   npx supabase login
   npx supabase link --project-ref YOUR_PROJECT_REF
   npx supabase db push
   npx supabase secrets set ANTHROPIC_API_KEY=YOUR_KEY VISION_MODEL=MODEL_ID
   npx supabase functions deploy identify-equipment
   npx supabase functions deploy delete-account
   ```

   `MODEL_ID` is an image-capable model from the [model list](https://platform.claude.com/docs/en/about-claude/models/overview).

3. In Supabase, open Authentication, then Email Templates, then Reset Password, and put `{{ .Token }}` in the message. The app asks for that code.
4. Restart with `npx expo start --clear`.

Each person gets 40 photo checks a day. Set the `SCANS_PER_DAY` secret to change that. Photos are sent for recognition and are not saved by GymScan. Some models need 30-day data retention on your API organisation, so check the model's page.

Photo recognition has been typechecked but not yet run against a live project. Try a few of your own gym's machines before you rely on it.

## Publish to the stores

`npx eas-cli@latest build --platform all` builds both apps in the cloud. You need an Expo account, an Apple Developer membership for iPhone, and a Google Play developer account for Android. Change the bundle id in `app/app.json` first if you want your own domain there. Both stores will ask for a privacy policy.

## Change the content or films

- `content/build-machines.mjs` holds every machine's text and `content/safety.mjs` the safety notes. Run `node content/build-machines.mjs` after editing.
- `node content/check-plans.mjs` checks the plans for every combination of answers.
- `studio/walk.mjs` walks through the whole app in a browser. It needs a web build first.
- `studio/` draws the films. It needs Google Chrome and ffmpeg.

  ```
  cd studio
  npm install
  node build-body.mjs
  node charts.mjs
  node render.mjs all use,setup f,m
  ```

  Existing films are skipped. Set `FORCE=1` to redraw them.

## Good to know

GymScan gives general guidance, not medical advice. The human figures are based on the MakeHuman base mesh, released under CC0 (`studio/source/makehuman/LICENSE.makehuman.md`).
