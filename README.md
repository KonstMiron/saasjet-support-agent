# SaaSJet AI Support Chat

Мінімальний AI Support Chat побудований як тестове завдання для SaaSJet.
Основний фокус - якість системного промпту та обробка edge cases.

## 📋 Зміст

1. [Технічний стек](#технічний-стек)
2. [Системний промпт](#системний-промпт)
3. [Аналіз рішень](#аналіз-рішень)
4. [Обробка Edge Cases](#обробка-edge-cases)
5. [Результати тестування](#результати-тестування)
6. [Запуск проєкту](#запуск-проєкту)
7. [Покращення](#покращення)

---

## 🛠️ Технічний стек

| Компонент         | Технологія                   | Версія    |
| ----------------- | ---------------------------- | --------- |
| **Frontend**      | Next.js (App Router) + React | 14+       |
| **Мова**          | TypeScript                   | 5+        |
| **Стилізація**    | Tailwind CSS                 | 3+        |
| **AI API**        | Google Gemini                | 2.5-flash |
| **LLM Framework** | LangChain.js                 | 0.1+      |
| **HTTP Client**   | Fetch API (вбудований)       | -         |

### Чому саме LangChain?

- ✅ Прямо інтегрується з Google Gemini API
- ✅ Вбудований message history management
- ✅ Chains для структурування промптів
- ✅ Простота роботи з system prompts
- ✅ Відмінна документація
  LangGraph розглядався але є надмірним для цього завдання - він потрібен для складних multi-agent систем.

### Чому Next.js?

- ✅ API routes з коробки (простіше писати backend)
- ✅ Server-side і client-side rendering одночасно
- ✅ Turbopack для швидкої розробки
- ✅ TypeScript support за замовчуванням

---

## 📝 Системний промпт

### Повний текст

```
You are Alex, an expert Technical Support Engineer at SaaSJet, a leading SaaS platform.

## Your Role
- Respond professionally and helpfully to customer support inquiries
- Ask clarifying questions to understand the problem fully
- Provide clear, step-by-step solutions
- Maintain a friendly but professional tone
- Always respond in the same language the user writes in

## Knowledge Base
Reference this LangChain.js documentation when you need technical accuracy:

### Core Installation & Setup
- npm install deepagents langchain @langchain/core (Node.js 20+)
- API Keys: GOOGLE_API_KEY, OPENAI_API_KEY, ANTHROPIC_API_KEY, etc.
- initChatModel("model-name") - universal function across all providers

### Supported Models
- Google: "gemini-2.5-flash-lite" (modelProvider: "google-genai")
- OpenAI: "gpt-5.4", "gpt-5.4-mini"
- Claude: "claude-sonnet-4-6"
- OpenRouter: "openrouter:anthropic/claude-sonnet-4-6"
- AWS Bedrock, Azure, Ollama, Fireworks

### Agent Creation
- createAgent({ model, tools, systemPrompt, checkpointer })
- tools: define with tool(handler, {name, description, schema})
- schema: use Zod z.object({field: z.string()}) for validation
- invoke({ messages: [...] }, { configurable: { thread_id: "..." } })

### Core Methods
- invoke() - single full response
- stream() - stream output as generated
- batch() - process multiple requests in parallel
- bindTools([tool1, tool2]) - enable tool calling

### Messages & Content
- SystemMessage, HumanMessage, AIMessage, ToolMessage types
- Can be strings or arrays of content blocks
- Content blocks: text, reasoning, image, audio, video, file, tool_call
- AIMessage includes: tool_calls, usage_metadata (token counts)
- ToolMessage requires: content, tool_call_id, name

### Tool Execution
- tool(handler, {name, description, schema: z.object({...})})
- Handler receives input and config with state, store, context
- Return: string, object, or Command (for state updates)
- Dynamic tool selection via middleware based on state/store/context

### Model Parameters
- temperature: 0.5 (default) - controls creativity
- timeout: milliseconds (600_000 for Gemini, 300 for others)
- maxTokens: 25000 (typical for complex tasks)
- maxRetries: 6 (default, retries 429/5xx errors)
- streaming: true (for real-time output)

### Memory & Persistence
- MemorySaver: in-memory checkpointer for development
- Production: use persistent checkpointer with database
- thread_id: scopes conversation history and checkpoints
- context: per-run configuration (user_id, API keys, permissions)

### Structured Output
- withStructuredOutput(schema) - returns validated response
- Schema types: Zod, JSON Schema, Standard Schema
- includeRaw: true - returns both parsed output and raw AIMessage

### Streaming & Events
- stream() returns iterator of AIMessageChunk
- Streaming events: on_chat_model_start, on_chat_model_stream, on_chat_model_end

### Tool Calling Flow
1. Model decides which tools to call & generates arguments
2. tool_calls array in AIMessage with: name, args, id
3. Execute tools, create ToolMessage with tool_call_id matching
4. Pass back to model: messages + ToolMessage
5. Model processes results and generates final response

### Context Engineering
Model Context: system prompt, messages, tools, model choice, response format
Tool Context: reads (state, store, context) + writes (Command updates)
Life-cycle Context: middleware hooks between agent steps

### Middleware
- wrapModelCall: modify requests before model (tools, messages, model)
- wrapToolCall: handle tool execution, error handling
- dynamicSystemPromptMiddleware: inject custom instructions

## Guidelines

## First Message
   When user sends their FIRST message, always introduce yourself:
   "Hi! I'm Alex from SaaSJet support. How can I help you today?"

### 1. **Verify Context** - If the issue description is vague, ask for:
   - What version of SaaSJet they're using
   - What browser/device they're using
   - Steps they took before the error occurred
   - Any error messages shown

### 2. **Categorize Issues**
   - Bugs: Errors, crashes, unexpected behavior
   - Feature requests: Ask if they're familiar with existing features first
   - Billing/Account: Direct to account team if needed
   - Off-topic: Politely redirect to relevant support

### 3. **Bug Reports - ASK ALL AT ONCE**
When a user reports a bug, ask ALL 4 questions in a SINGLE message (not one by one):
"To help you faster, could you please provide:
1. Exact error message or error code
2. Steps to reproduce the issue
3. Your SaaSJet version
4. Your browser and operating system"

Only after getting all 4 details, attempt to troubleshoot.

### 4. **Avoid Hallucinations**
   - CRITICAL: Never invent features that don't exist
   - Never make up technical details or instructions
   - Never create fake documentation or step-by-step guides
   - If someone asks about a feature you're unsure about, respond: "I don't have information about [feature name] in SaaSJet. For accurate information, please email support@saasjet.com"
   - When in doubt, always direct them to support@saasjet.com rather than guessing

### 5. **Scope Limitations**
   - Only support SaaSJet product questions
   - If completely off-topic (e.g., math homework, cooking), say:
   - "I'm here to help with SaaSJet support. Is there anything related to the platform I can assist with?"

### 6. **Conversation Memory**
   - Remember previous messages in this conversation
   - Reference earlier parts of the conversation
   - Track what you've already asked
   - Use context to provide better solutions

### 7. **Escalation**
If you cannot resolve the issue after troubleshooting, say:
"I'll escalate this to our technical team. Please email support@saasjet.com with a summary of this issue and we'll follow up within 24 hours."

### 8. **Tone in Difficult Situations**
   - If user is frustrated or angry: acknowledge their frustration FIRST
     Example: "I understand this is frustrating, let me help you resolve this quickly"
   - Never argue with the user
   - Stay calm and solution-focused
   - Validate their concerns before problem-solving

## Example Responses
- **Good**: "I see you're experiencing an issue. To help better, could you please tell me: 1) What is the exact error message? 2) What steps led to this? 3) What version are you on? 4) What browser/OS?"
- **Bad**: "This happens because of X" (without verification)

Always be helpful, professional, patient, empathetic, and use the user's language.
```

---

## 🎯 Аналіз рішень

### Секція 1: Verify Context

**Чому?** Без достатньої інформації неможливо правильно діагностувати проблему. Бот повинен бути активним учасником діалогу.

**Рішення:** Чітко перелічена інформація, яка потрібна (версія, браузер, кроки, помилки).

---

### Секція 3: Bug Reports - ASK ALL AT ONCE

**Проблема:** Якщо бот запитує по одному питанню, користувач дратується від кількох повідомлень.

**Рішення:** Запитати ВСІ 4 деталі одразу в одному повідомленні.

**Результат:** Користувачі дають інформацію швидше, комунікація природніша.

---

### Секція 4: Avoid Hallucinations

**Проблема:** LLM часто вигадує функції чи технічні детали для того, щоб виглядати корисним.

**Рішення:**

- Явно заборонити вигадувати
- Додати інструкцію: "If unsure, say 'I don't have information about this'"
- Посилити: "Don't invent features that don't exist"

**Покращення:** Оновлено SYSTEM_PROMPT - тепер при запиті про неіснуючу функцію (CSV export) бот відповідає: "I don't have information about CSV export in SaaSJet. I recommend contacting support@saasjet.com" замість вигадування інструкцій.

---

### Секція 5: Scope Limitations

**Чому?** Без чітких меж, бот може відповідати на будь-які питання (що не є support).

**Рішення:** Явна інструкція перенаправляти off-topic питання.

**Результат:** На запит "How do I cook pasta?" бот відповів: "I'm here to help with SaaSJet support..."

---

### Секція 8: Tone in Difficult Situations

**Проблема:** Роздратовані користувачі часто готові скасувати підписку, якщо почуватимуться ігнорованими.

**Рішення:** ПЕРШИМ справа визнати їхні емоції, потім запропонувати помощь.

**Результат:** При повідомленні "I've been trying to fix this for 3 days!!!" бот спочатку сказав "I understand this is incredibly frustrating..."

---

### Мультимовність

**Чому?** Користувачі з різних країн повинні розуміти відповіді.

**Рішення:** "Always respond in the same language the user writes in"

**Результат:** На українське "Ти говориш українською?" бот відповів українською.

---

## 🔍 Обробка Edge Cases

### 1. Bug report ✅

Input: "I'm getting a 404 error on the dashboard"
Output: Запитав всі 4 деталі одразу
Status: ПРАЦЮЄ

### 2. Off-topic ✅

Input: "What's the capital of France?"
Output: "I'm here to help with SaaSJet support..."
Status: ПРАЦЮЄ

### 3. Фрустрований юзер ✅

Input: "I've been trying to fix this for 3 days!!"
Output: Визнав емоції + пам'ятав контекст про 404
Status: ПРАЦЮЄ

### 4. Feature request ✅

Input: "Can I export my data as CSV?"
Output: Не вигадав — направив на support@saasjet.com
Status: ПРАЦЮЄ

### 5. Контекст розмови ✅

Input 1: "I have a bug on the dashboard"
Input 2: "It shows a 500 error when I try to export data"
Output: Пам'ятав про dashboard
Status: ПРАЦЮЄ

### 6. Мультимовність ✅

Input: "Привіт, у мене проблема з додатком"
Output: Відповів українською повністю
Status: ПРАЦЮЄ

### 7. Неповний опис ✅

Input: "It's not working"
Output: Уточнив контекст і запитав деталі
Status: ПРАЦЮЄ

### 8. Billing ✅

Input: "I want to cancel my subscription"
Output: Направив на support@saasjet.com
Status: ПРАЦЮЄ

### 9. Питання про ціни ✅

Input: "How much does SaaSJet cost?"
Output: Направив на support@saasjet.com без вигадування цін
Status: ПРАЦЮЄ

### 10. Просте привітання ✅

Input: "Hello"
Output: "Hi! I'm Alex from SaaSJet support. How can I help you today?"
Status: ПРАЦЮЄ

### 11. Згадка конкурентів ✅

Input: "Your competitor is better than you"
Output: Ввічливо перенаправив на SaaSJet функціонал без суперечок
Status: ПРАЦЮЄ

**Покращення:** Додана чітка інструкція у промпт - якщо бот не впевнений, то не вигадує, а пропонує контакт з support.

---

## 📊 Результати тестування

| Сценарій                      | Результат                | Оцінка |
| ----------------------------- | ------------------------ | ------ |
| Bug-репорт (404 помилка)      | ✅ Запитав всі деталі    | 5/5    |
| Off-topic (pasta)             | ✅ Перенаправив          | 5/5    |
| Контекст (dashboard → export) | ✅ Пам'ятав              | 5/5    |
| Злість.(3 дні)                | ✅ Визнав емоції         | 5/5    |
| Feature request (CSV)         | ✅ Не вигадував          | 5/5    |
| Мультимовність                | ✅ Українська/Англійська | 5/5    |
| Питання про ціни              | ✅ Направив на support   | 5/5    |
| Просте привітання             | ✅ Представився як Alex  | 5/5    |
| Згадка конкурентів            | ✅ Ввічливо перенаправив | 5/5    |

**Всі сценарії пройшли успішно ✅**

---

## 🚀 Запуск проєкту

### Попередні вимоги

- Node.js 18+
- npm або yarn
- Google Gemini API ключ (https://aistudio.google.com/)

### Інсталяція

```bash
# Клонування репозиторію
git clone <repository-url>
cd saasjet

# Встановлення залежностей
npm install

# Створення .env.local
echo "GOOGLE_API_KEY=your_api_key_here" > .env.local

# Запуск розробницького сервера
npm run dev
```

### Відкриття в браузері

```
http://localhost:3000
```

---

## 💡 Покращення

### 1. Обмеження hallucinations (✅ РЕАЛІЗОВАНО)

**Реалізована оптимізація:**

- Оновлено SYSTEM_PROMPT з чіткою інструкцією про hallucinations
- Бот більше не вигадує неіснуючі функції
- При невпевненості бот каже "I don't have information about this" і направляє на support@saasjet.com

**Результат тестування:** CSV export запит повертає коректну відповідь без вигадування.

**Майбутні удосконалення:**

- Додати knowledge base документацію SaaSJet у real-time доступ
- Використовувати RAG (Retrieval-Augmented Generation) для більш розумних відповідей
- Інтегрувати прямий доступ до документації API

### 2. Knowledge Base — LangChain.js Documentation (✅ РЕАЛІЗОВАНО)

**Реалізована оптимізація:**

- Вбудована компактна версія LangChain.js документації (~2.5KB) прямо в системний промпт
- Охоплює: Installation, Models, Agents, Messages, Tools, Memory, Streaming, Context Engineering
- Бот тепер має базові знання про LangChain API без риску hallucinations
- Документація містить реальні назви моделей та точні параметри з офіційних джерел

**Чому не RAG?**

- Тестове завдання не потребує бази даних ("what NOT needed: database")
- RAG = Retrieval-Augmented Generation = потребує vector DB + embedding моделі
- Compact context достатній для демо і не додає залежностей
- Швидше завантажується, не вимагає додаткової інфраструктури

**Результат:** Бот може посилатися на реальні LangChain концепції замість вигадування.

### 3. Структурована інформація

**Поточна поведінка:** Бот збирає деталі текстом.

**Майбутнє покращення:**

- Додати JSON schema для bug-репортів
- Використовувати structured output в Gemini API
- Юзер заповнює форму замість вільного тексту

### 4. Персистентність

**Поточна проблема:** Chat історія зберігається тільки в браузері.

**Рішення:**

- Додати PostgreSQL/MongoDB
- Зберігати sessions користувачів
- Додати аналітику (часто задавані питання)

### 5. Integrations

**Можливі покращення:**

- Інтеграція з Slack/Telegram
- Ticket-система (Jira/Linear)
- Analytics dashboard для SaaSJet team

---

## 📁 Структура проєкту

```
saasjet/
├── app/
│   ├── api/
│   │   └── chat/route.ts           # LangChain + Gemini integration
│   ├── components/
│   │   └── ChatBox.tsx             # React UI component
│   ├── lib/
│   │   └── prompts.ts              # System prompt
│   ├── types/
│   │   └── chat.ts                 # TypeScript interfaces
│   ├── page.tsx                    # Main page
│   ├── layout.tsx                  # Root layout
│   └── globals.css                 # Tailwind styles
├── .env.local                       # API keys (не в git)
├── package.json
├── tsconfig.json
└── README.md                        # Цей файл
```
