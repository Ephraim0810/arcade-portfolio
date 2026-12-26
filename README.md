# Arcade portfolio

A React character-select screen doubles as a portfolio. GSAP animates the SVG character as you move through sections, Lenis handles scrolling and the project gallery supports keyboard navigation.

## Local preview

Use Node 24 or newer. Run `npm install` and `npm run dev`, then open http://127.0.0.1:5184. For a production preview, run `npm run build` followed by `npm start`. Stop any other preview on that port first.

## How it fits together

- **main.jsx and Player.jsx** coordinate the character pose with section transitions.
- **Gallery.jsx** reads projects, evidence and links from the profile endpoint.
- **database.mjs** loads sample.json into an in-memory SQLite table. Edits to the sample take effect after restarting the server.
- **assistant.mjs** retrieves project passages and matches role requirements to examples. Optionally set LOCAL_MODEL to the absolute path of a local Qwen GGUF file outside the project. With node-llama-cpp installed, the model can select a passage for an open-ended project question. Answers fall back to portfolio records.

This public edition includes one project. The full database, personal photos, résumé, inbox, model weights and third-party film posters stay out of the repository. The contact demo discards submissions. Use this as a local preview.
