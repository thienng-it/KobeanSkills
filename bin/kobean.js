#!/usr/bin/env node

/**
 * kobean CLI — zero-dependency manager for KobeanSkills
 * Multi-role engineering orchestration & Universal Cross-Agent MCP Manager
 * Natively supports Gemini CLI, Antigravity, Claude Code (Claude CLI), and OpenAI Codex.
 */

const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { execSync, spawnSync } = require('child_process');

const PKG_ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const command = args[0] || 'init';

// Built-in vetted MCP Marketplace Catalog (48 top connectors across 9 categories)
const MCP_PRESETS = {
  // Databases & Storage (10)
  postgres: {
    name: 'postgres',
    category: 'Databases & Storage',
    description: 'PostgreSQL database inspector and query runner',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-postgres', '${DATABASE_URL}']
    },
    requiredEnv: ['DATABASE_URL'],
    sampleEnv: 'DATABASE_URL="postgresql://user:password@localhost:5432/mydb"'
  },
  sqlite: {
    name: 'sqlite',
    category: 'Databases & Storage',
    description: 'SQLite database inspector and SQL executor',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-sqlite', '--db-path', '${SQLITE_DB_PATH:-./dev.db}']
    },
    requiredEnv: [],
    sampleEnv: 'SQLITE_DB_PATH="./dev.db"'
  },
  mysql: {
    name: 'mysql',
    category: 'Databases & Storage',
    description: 'MySQL database runner, query execution, and schema analysis',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-mysql', '${MYSQL_URL}']
    },
    requiredEnv: ['MYSQL_URL'],
    sampleEnv: 'MYSQL_URL="mysql://user:password@localhost:3306/mydb"'
  },
  supabase: {
    name: 'supabase',
    category: 'Databases & Storage',
    description: 'Supabase Postgres tables, edge functions, auth, and storage management',
    config: {
      command: 'npx',
      args: ['-y', '@supabase/mcp-server-supabase'],
      env: {
        SUPABASE_URL: '${SUPABASE_URL}',
        SUPABASE_SERVICE_ROLE_KEY: '${SUPABASE_SERVICE_ROLE_KEY}'
      }
    },
    requiredEnv: ['SUPABASE_URL', 'SUPABASE_SERVICE_ROLE_KEY'],
    sampleEnv: 'SUPABASE_URL="https://xxx.supabase.co"\nSUPABASE_SERVICE_ROLE_KEY="eyJ..."'
  },
  neon: {
    name: 'neon',
    category: 'Databases & Storage',
    description: 'Neon serverless Postgres branching, migrations, and query execution',
    config: {
      command: 'npx',
      args: ['-y', '@neondatabase/mcp-server-neon'],
      env: {
        NEON_API_KEY: '${NEON_API_KEY}'
      }
    },
    requiredEnv: ['NEON_API_KEY'],
    sampleEnv: 'NEON_API_KEY="neon_api_..."'
  },
  redis: {
    name: 'redis',
    category: 'Databases & Storage',
    description: 'Redis in-memory key-value cache, pub/sub, and data structure inspection',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-redis', '${REDIS_URL}']
    },
    requiredEnv: ['REDIS_URL'],
    sampleEnv: 'REDIS_URL="redis://localhost:6379"'
  },
  mongodb: {
    name: 'mongodb',
    category: 'Databases & Storage',
    description: 'MongoDB document collection queries, aggregation, and index inspection',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-mongodb', '${MONGODB_URI}']
    },
    requiredEnv: ['MONGODB_URI'],
    sampleEnv: 'MONGODB_URI="mongodb://localhost:27017/mydb"'
  },
  clickhouse: {
    name: 'clickhouse',
    category: 'Databases & Storage',
    description: 'ClickHouse columnar analytics database query engine and table schema inspector',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-clickhouse'],
      env: {
        CLICKHOUSE_HOST: '${CLICKHOUSE_HOST}',
        CLICKHOUSE_PASSWORD: '${CLICKHOUSE_PASSWORD}'
      }
    },
    requiredEnv: ['CLICKHOUSE_HOST', 'CLICKHOUSE_PASSWORD'],
    sampleEnv: 'CLICKHOUSE_HOST="http://localhost:8123"\nCLICKHOUSE_PASSWORD="password"'
  },
  pinecone: {
    name: 'pinecone',
    category: 'Databases & Storage',
    description: 'Pinecone vector database index management, upserting, and similarity search',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-pinecone'],
      env: {
        PINECONE_API_KEY: '${PINECONE_API_KEY}'
      }
    },
    requiredEnv: ['PINECONE_API_KEY'],
    sampleEnv: 'PINECONE_API_KEY="pcsk_..."'
  },
  qdrant: {
    name: 'qdrant',
    category: 'Databases & Storage',
    description: 'Qdrant vector search engine collection management and vector payload filtering',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-qdrant'],
      env: {
        QDRANT_URL: '${QDRANT_URL}',
        QDRANT_API_KEY: '${QDRANT_API_KEY}'
      }
    },
    requiredEnv: ['QDRANT_URL'],
    sampleEnv: 'QDRANT_URL="http://localhost:6333"\nQDRANT_API_KEY="optional_api_key"'
  },

  // Developer Tools & CI (8)
  github: {
    name: 'github',
    category: 'Developer Tools & CI',
    description: 'GitHub issues, pull requests, commits, branches, and repository searching',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-github'],
      env: {
        GITHUB_PERSONAL_ACCESS_TOKEN: '${GITHUB_TOKEN}'
      }
    },
    requiredEnv: ['GITHUB_TOKEN'],
    sampleEnv: 'GITHUB_TOKEN="ghp_xxxxxxxxxxxxxxxxxxxx"'
  },
  gitlab: {
    name: 'gitlab',
    category: 'Developer Tools & CI',
    description: 'GitLab merge requests, pipelines, issues, and project repository access',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-gitlab'],
      env: {
        GITLAB_PERSONAL_ACCESS_TOKEN: '${GITLAB_TOKEN}'
      }
    },
    requiredEnv: ['GITLAB_TOKEN'],
    sampleEnv: 'GITLAB_TOKEN="glpat-xxxxxxxxxxxxxxxxxxxx"'
  },
  linear: {
    name: 'linear',
    category: 'Developer Tools & CI',
    description: 'Linear issue tracker, cycles, projects, and backlog task management',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-linear'],
      env: {
        LINEAR_API_KEY: '${LINEAR_API_KEY}'
      }
    },
    requiredEnv: ['LINEAR_API_KEY'],
    sampleEnv: 'LINEAR_API_KEY="lin_api_..."'
  },
  jira: {
    name: 'jira',
    category: 'Developer Tools & CI',
    description: 'Atlassian Jira enterprise issue tracking, sprints, and project boards',
    config: {
      command: 'npx',
      args: ['-y', '@atlassian/mcp-server-jira'],
      env: {
        JIRA_API_TOKEN: '${JIRA_API_TOKEN}',
        JIRA_DOMAIN: '${JIRA_DOMAIN}',
        JIRA_EMAIL: '${JIRA_EMAIL}'
      }
    },
    requiredEnv: ['JIRA_API_TOKEN', 'JIRA_DOMAIN', 'JIRA_EMAIL'],
    sampleEnv: 'JIRA_API_TOKEN="token"\nJIRA_DOMAIN="myorg.atlassian.net"\nJIRA_EMAIL="user@org.com"'
  },
  docker: {
    name: 'docker',
    category: 'Developer Tools & CI',
    description: 'Docker container, image, network, and compose service lifecycle manager',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-docker']
    },
    requiredEnv: [],
    sampleEnv: ''
  },
  kubernetes: {
    name: 'kubernetes',
    category: 'Developer Tools & CI',
    description: 'Kubernetes cluster introspection, pods, deployments, services, and event logs',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-kubernetes']
    },
    requiredEnv: [],
    sampleEnv: 'KUBECONFIG="~/.kube/config"'
  },
  sentry: {
    name: 'sentry',
    category: 'Developer Tools & CI',
    description: 'Sentry issue diagnostics, stack traces, and exception tag inspection for kb-debug',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-sentry', '--auth-token', '${SENTRY_AUTH_TOKEN}']
    },
    requiredEnv: ['SENTRY_AUTH_TOKEN'],
    sampleEnv: 'SENTRY_AUTH_TOKEN="sntrys_..."'
  },
  postman: {
    name: 'postman',
    category: 'Developer Tools & CI',
    description: 'Postman API collections, environments, workspaces, and mock server testing',
    config: {
      command: 'npx',
      args: ['-y', '@postman/postman-mcp-server'],
      env: {
        POSTMAN_API_KEY: '${POSTMAN_API_KEY}'
      }
    },
    requiredEnv: ['POSTMAN_API_KEY'],
    sampleEnv: 'POSTMAN_API_KEY="PMAK-..."'
  },

  // Web & Testing (4)
  playwright: {
    name: 'playwright',
    category: 'Web & Testing',
    description: 'Headless browser automation, navigation, element clicks, and end-to-end testing',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-playwright']
    },
    requiredEnv: [],
    sampleEnv: ''
  },
  puppeteer: {
    name: 'puppeteer',
    category: 'Web & Testing',
    description: 'Chrome browser automation, viewport screenshot rendering, and web scraping',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-puppeteer']
    },
    requiredEnv: [],
    sampleEnv: ''
  },
  'chrome-devtools': {
    name: 'chrome-devtools',
    category: 'Web & Testing',
    description: 'Chrome DevTools MCP protocol for live DOM, CSS, network requests, and performance',
    config: {
      command: 'npx',
      args: ['-y', 'chrome-devtools-mcp']
    },
    requiredEnv: [],
    sampleEnv: ''
  },
  fetch: {
    name: 'fetch',
    category: 'Web & Testing',
    description: 'Web page fetching and HTML-to-Markdown conversion for clean agent consumption',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-fetch']
    },
    requiredEnv: [],
    sampleEnv: ''
  },

  // Search & Intelligence (5)
  'brave-search': {
    name: 'brave-search',
    category: 'Search & Intelligence',
    description: 'Real-time web search and news querying via privacy-focused Brave Search API',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-brave-search'],
      env: {
        BRAVE_API_KEY: '${BRAVE_API_KEY}'
      }
    },
    requiredEnv: ['BRAVE_API_KEY'],
    sampleEnv: 'BRAVE_API_KEY="BSAxxxxxxxxxxxx"'
  },
  exa: {
    name: 'exa',
    category: 'Search & Intelligence',
    description: 'Exa AI neural web search engine optimized for LLM knowledge retrieval and scraping',
    config: {
      command: 'npx',
      args: ['-y', 'exa-mcp-server'],
      env: {
        EXA_API_KEY: '${EXA_API_KEY}'
      }
    },
    requiredEnv: ['EXA_API_KEY'],
    sampleEnv: 'EXA_API_KEY="your-exa-api-key"'
  },
  tavily: {
    name: 'tavily',
    category: 'Search & Intelligence',
    description: 'Tavily Search API built specifically for AI agents, research, and factual grounding',
    config: {
      command: 'npx',
      args: ['-y', 'tavily-mcp'],
      env: {
        TAVILY_API_KEY: '${TAVILY_API_KEY}'
      }
    },
    requiredEnv: ['TAVILY_API_KEY'],
    sampleEnv: 'TAVILY_API_KEY="tvly-..."'
  },
  memory: {
    name: 'memory',
    category: 'Search & Intelligence',
    description: 'Knowledge graph persistent associative memory storing entities and relations across sessions',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-memory']
    },
    requiredEnv: [],
    sampleEnv: ''
  },
  arxiv: {
    name: 'arxiv',
    category: 'Search & Intelligence',
    description: 'ArXiv scientific preprint search, abstract extraction, and academic paper retrieval',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-arxiv']
    },
    requiredEnv: [],
    sampleEnv: ''
  },

  // Cloud & Big Data (4)
  cloudflare: {
    name: 'cloudflare',
    category: 'Cloud & Big Data',
    description: 'Cloudflare Workers, KV, D1 databases, R2 storage, and DNS zone management',
    config: {
      command: 'npx',
      args: ['-y', '@cloudflare/mcp-server-cloudflare'],
      env: {
        CLOUDFLARE_API_TOKEN: '${CLOUDFLARE_API_TOKEN}'
      }
    },
    requiredEnv: ['CLOUDFLARE_API_TOKEN'],
    sampleEnv: 'CLOUDFLARE_API_TOKEN="token"'
  },
  bigquery: {
    name: 'bigquery',
    category: 'Cloud & Big Data',
    description: 'Google Cloud BigQuery datasets, tables, SQL queries, and schema discovery',
    config: {
      command: 'npx',
      args: ['-y', '@google-cloud/bigquery-mcp']
    },
    requiredEnv: [],
    sampleEnv: 'GOOGLE_APPLICATION_CREDENTIALS="~/.config/gcloud/application_default_credentials.json"'
  },
  'aws-kb': {
    name: 'aws-kb',
    category: 'Cloud & Big Data',
    description: 'AWS Bedrock Knowledge Base vector search and enterprise document retrieval',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-aws-kb-retrieval'],
      env: {
        AWS_ACCESS_KEY_ID: '${AWS_ACCESS_KEY_ID}',
        AWS_SECRET_ACCESS_KEY: '${AWS_SECRET_ACCESS_KEY}',
        AWS_REGION: '${AWS_REGION}'
      }
    },
    requiredEnv: ['AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'AWS_REGION'],
    sampleEnv: 'AWS_ACCESS_KEY_ID="AKIA..."\nAWS_SECRET_ACCESS_KEY="..."\nAWS_REGION="us-east-1"'
  },
  snowflake: {
    name: 'snowflake',
    category: 'Cloud & Big Data',
    description: 'Snowflake enterprise data warehouse SQL execution, tables, and warehouse monitoring',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-snowflake'],
      env: {
        SNOWFLAKE_ACCOUNT: '${SNOWFLAKE_ACCOUNT}',
        SNOWFLAKE_USER: '${SNOWFLAKE_USER}',
        SNOWFLAKE_PASSWORD: '${SNOWFLAKE_PASSWORD}'
      }
    },
    requiredEnv: ['SNOWFLAKE_ACCOUNT', 'SNOWFLAKE_USER', 'SNOWFLAKE_PASSWORD'],
    sampleEnv: 'SNOWFLAKE_ACCOUNT="xy12345"\nSNOWFLAKE_USER="user"\nSNOWFLAKE_PASSWORD="pwd"'
  },

  // Productivity, Files & Comms (7)
  filesystem: {
    name: 'filesystem',
    category: 'Productivity & Comms',
    description: 'Secure, scoped local directory read/write file access within designated boundaries',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-filesystem', '.']
    },
    requiredEnv: [],
    sampleEnv: ''
  },
  slack: {
    name: 'slack',
    category: 'Productivity & Comms',
    description: 'Slack workspace channel messaging, threads, user lookup, and notification dispatch',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-slack'],
      env: {
        SLACK_BOT_TOKEN: '${SLACK_BOT_TOKEN}',
        SLACK_TEAM_ID: '${SLACK_TEAM_ID}'
      }
    },
    requiredEnv: ['SLACK_BOT_TOKEN', 'SLACK_TEAM_ID'],
    sampleEnv: 'SLACK_BOT_TOKEN="xoxb-..."\nSLACK_TEAM_ID="T01234567"'
  },
  discord: {
    name: 'discord',
    category: 'Productivity & Comms',
    description: 'Discord guild channel messages, voice channel info, and bot announcements',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-discord'],
      env: {
        DISCORD_BOT_TOKEN: '${DISCORD_BOT_TOKEN}'
      }
    },
    requiredEnv: ['DISCORD_BOT_TOKEN'],
    sampleEnv: 'DISCORD_BOT_TOKEN="OTkx..."'
  },
  notion: {
    name: 'notion',
    category: 'Productivity & Comms',
    description: 'Notion workspace database query, page content reading, and document updating',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-notion'],
      env: {
        NOTION_API_KEY: '${NOTION_API_KEY}'
      }
    },
    requiredEnv: ['NOTION_API_KEY'],
    sampleEnv: 'NOTION_API_KEY="secret_..."'
  },
  'google-drive': {
    name: 'google-drive',
    category: 'Productivity & Comms',
    description: 'Google Drive file listing, document search, and spreadsheet/doc content reading',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-google-drive'],
      env: {
        GOOGLE_DRIVE_CLIENT_ID: '${GOOGLE_DRIVE_CLIENT_ID}'
      }
    },
    requiredEnv: ['GOOGLE_DRIVE_CLIENT_ID'],
    sampleEnv: 'GOOGLE_DRIVE_CLIENT_ID="client_id"'
  },
  'google-maps': {
    name: 'google-maps',
    category: 'Productivity & Comms',
    description: 'Google Maps Places, Geocoding, Directions, and Distance Matrix API integration',
    config: {
      command: 'npx',
      args: ['-y', '@modelcontextprotocol/server-google-maps'],
      env: {
        GOOGLE_MAPS_API_KEY: '${GOOGLE_MAPS_API_KEY}'
      }
    },
    requiredEnv: ['GOOGLE_MAPS_API_KEY'],
    sampleEnv: 'GOOGLE_MAPS_API_KEY="AIzaSy..."'
  },
  resend: {
    name: 'resend',
    category: 'Productivity & Comms',
    description: 'Resend transactional email delivery, template testing, and domain analytics',
    config: {
      command: 'npx',
      args: ['-y', '@resend/mcp-server-resend'],
      env: {
        RESEND_API_KEY: '${RESEND_API_KEY}'
      }
    },
    requiredEnv: ['RESEND_API_KEY'],
    sampleEnv: 'RESEND_API_KEY="re_placeholder_token"'
  },

  // Architecture & Diagrams (3)
  drawio: {
    name: 'drawio',
    category: 'Architecture & Diagrams',
    description: 'Editable draw.io live browser canvas MCP server for human+AI architecture diagrams',
    config: {
      command: 'npx',
      args: ['-y', '@next-ai-drawio/mcp-server']
    },
    requiredEnv: [],
    sampleEnv: ''
  },
  deepwiki: {
    name: 'deepwiki',
    category: 'Architecture & Diagrams',
    description: 'Fetch external open-source repository wikis from deepwiki.com as clean Markdown',
    config: {
      command: 'npx',
      args: ['-y', 'mcp-deepwiki']
    },
    requiredEnv: [],
    sampleEnv: ''
  },
  gitdiagram: {
    name: 'gitdiagram',
    category: 'Architecture & Diagrams',
    description: 'Remote MCP server for instant architecture diagrams of public GitHub repositories',
    config: {
      type: 'http',
      url: 'https://gitdiagram.com/mcp'
    },
    requiredEnv: [],
    sampleEnv: ''
  },

  // Design & UI (4)
  'figma-context': {
    name: 'figma-context',
    category: 'Design & UI',
    description: 'Extracts clean Figma AutoLayout, spacing, and token trees for AI coding agents (GLips/Figma-Context-MCP)',
    config: {
      command: 'npx',
      args: ['-y', 'figma-developer-mcp', '--stdio'],
      env: {
        FIGMA_API_KEY: '${FIGMA_API_KEY}'
      }
    },
    requiredEnv: ['FIGMA_API_KEY'],
    sampleEnv: 'FIGMA_API_KEY="figd_..."'
  },
  agentation: {
    name: 'agentation',
    category: 'Design & UI',
    description: 'Live localhost visual annotation pin-to-fix bridge for coding agents (benjitaylor/agentation)',
    config: {
      command: 'npx',
      args: ['-y', 'agentation-mcp']
    },
    requiredEnv: [],
    sampleEnv: ''
  },
  shadcn: {
    name: 'shadcn',
    category: 'Design & UI',
    description: 'Official shadcn/ui component registry inspection and minimalist primitive installation',
    config: {
      command: 'npx',
      args: ['-y', 'shadcn', 'mcp']
    },
    requiredEnv: [],
    sampleEnv: ''
  },
  '21st-dev': {
    name: '21st-dev',
    category: 'Design & UI',
    description: 'Search and pull vetted React/Tailwind minimalist UI blocks from 21st.dev (21st-dev/magic-mcp)',
    config: {
      command: 'npx',
      args: ['-y', '@21st-dev/magic'],
      env: {
        TWENTY_FIRST_API_KEY: '${TWENTY_FIRST_API_KEY}'
      }
    },
    requiredEnv: ['TWENTY_FIRST_API_KEY'],
    sampleEnv: 'TWENTY_FIRST_API_KEY="21st_..."'
  },

  // Agent Optimization & RE (3)
  headroom: {
    name: 'headroom',
    category: 'Agent Optimization & RE',
    description: 'Local sub-millisecond tool-output, log, JSON, and AST token compressor (headroomlabs-ai/headroom)',
    config: {
      command: 'uvx',
      args: ['--from', 'headroom-ai[mcp]', 'headroom-mcp']
    },
    requiredEnv: [],
    sampleEnv: ''
  },
  'claude-mem': {
    name: 'claude-mem',
    category: 'Agent Optimization & RE',
    description: 'Cross-session episodic SQLite observer with 3-step progressive memory search (thedotmack/claude-mem)',
    config: {
      command: 'npx',
      args: ['-y', 'claude-mem', 'mcp']
    },
    requiredEnv: [],
    sampleEnv: ''
  },
  rea: {
    name: 'rea',
    category: 'Agent Optimization & RE',
    description: 'Reverse-engineer native binaries, Electron apps, JS bundles, and websites with evidence citations (morluto/rea)',
    config: {
      command: 'npx',
      args: ['-y', 'rea-agents', 'mcp']
    },
    requiredEnv: [],
    sampleEnv: ''
  }
};

function showHelp(topic) {
  if (!topic) {
    console.log(`
KobeanSkills CLI (v0.5)

Usage:
  bunx kobean-skills [command] [options]  (fastest)
  npx kobean-skills [command] [options]
  kobean [command] [options]

Core Commands:
  init [dir] [--upgrade] [--harness]      Auto-detect stack and initialize/upgrade .kobean/ safely
  status [dir] [--json]                   Show 1-screen org compass (stack, persona, Beads, memory, MCP hash)
  budget [dir] [--cache-lint]             Enforce passive token cap (<= 1,800t), doctrine-core & cache hygiene
  budget mode [normal|conserve|survival]  Switch session-boundary $450/$900 budget zone & ZDR cache policy
  shield [dir] [--strict] [--json]        Scan rules, skills, and MCP configs for injection, @latest & secrets
  harness sync|status [dir] [--json]      Sync Claude/Codex/Gemini ignore shields, hooks, search & cache caps
  hook pre-tool [--role <r>] [dir]        Deterministic PreToolUse guard (blocks .env, freeze, self-mod, rm -rf)
  exec [--max-lines 25] -- <cmd...>       Run command with secret redaction, 0700 log tee & loss-aware summary
  evolve status|propose|promote|graduate  Federated cross-repo learning & zero-token code graduation
  pr-receipt [dir] [--base ref]           Generate commit-bound SHA + gate evidence receipt for Pull Requests
  docs                                    Open the interactive documentation web page in your browser
  guide                                   Display the developer workflow guide and prompt cheatsheet
  pr-template [dir]                       Scaffold clean GitHub PR template (.github/pull_request_template.md)
  install                                 Install globally into ~/.gemini, ~/.claude, and ~/.codex
  doctor                                  Check status of companion CLI tools, agent CLIs, and MCP connectors
  help [command]                          Show detailed manual and options for a specific command

Org Governance, UI Gate, Freeze & Memory Commands:
  role verify <role> [dir] [--base ref]   Verify git diff obeys freeze, forbidden, and role writes globs
  freeze list|add|remove [glob] [dir]     Manage immutable freeze globs overriding all 24 roles
  glossary list|add|remove [term] [def]   Manage Ubiquitous Language domain nouns in .kobean/project.yaml
  ui check [dir] [--url u] [--strict]     Run deterministic accessibility & anti-slop UI verification gate
  memory index|list|add|hit|mine|compact  Manage 2-tier confidence-scored project learnings (.kobean/memory.yaml)

MCP Connector & Marketplace Commands:
  mcp                           List configured MCP servers, sync status, and environment checks
  mcp marketplace [category]    Browse 48 vetted MCP servers across 9 categories (incl. Design & Optimization)
  mcp search <keyword>          Search the marketplace for connectors (e.g. database, figma, headroom, rea)
  mcp add <name>                Add a preset or custom connector and auto-sync all agent files
  mcp remove <name>             Remove an MCP server from configuration and update agent files
  mcp sync [--global]           Synchronize .kobean/mcp.json across Claude, Gemini, Antigravity & Codex
  mcp presets                   Alias for 'mcp marketplace'

Atlas & Diagram Verification Commands:
  atlas check [dir] [--editorial] Verify docs/atlas file:line citations, git drift, and editorial SVG geometry
  atlas status [dir]              Summarize docs/atlas coverage, pinned SHA, and graphify status
  atlas pr-check [--base ref]     Check 3-dot merge-base diff materiality for PR architecture diagrams

Architecture & Inspection Commands:
  skills [name]                 List all 10 entry skills or display a specific skill runbook
  roles [phase|name]            List all 24 specialist role contracts or inspect a specific role
  roles export [opts]           Opt-in compile roles to .claude/agents, .codex/agents, or .gemini/agents
  playbooks [query]             Browse 10 step-by-step engineering playbooks

Examples:
  bunx kobean-skills init
  bunx kobean-skills status
  bunx kobean-skills role verify frontend
  bunx kobean-skills ui check --strict
  bunx kobean-skills memory list --scope ui
  bunx kobean-skills mcp marketplace design
  bunx kobean-skills atlas check
  bunx kobean-skills skills
  bunx kobean-skills skill atlas
  bunx kobean-skills role atlas-architect
  bunx kobean-skills doctor
  bunx kobean-skills help atlas
`);
    return;
  }

  const t = topic.toLowerCase().trim();
  if (t === 'init') {
    console.log(`
Command: kobean init [target-dir]

Summary:
  Zero-clone initialization of KobeanSkills into any repository.

What it does:
  1. Creates self-contained .kobean/ folder with skills, roles, stack guides, and templates.
  2. Wires Gemini CLI & Antigravity discovery (.agents/skills/ & GEMINI.md / AGENTS.md).
  3. Wires Claude CLI discovery (.claude/skills/ & CLAUDE.md).
  4. Wires Codex CLI discovery (.codex/skills/ & AGENTS.md).
  5. Configures Cross-Agent MCP connectors (.kobean/mcp.json, .mcp.json, .codex/config.toml).
  6. Scaffolds GitHub Pull Request template (.github/pull_request_template.md).

Arguments:
  target-dir    Optional directory path (defaults to current working directory).

Examples:
  bunx kobean-skills init
  bunx kobean-skills init /path/to/my-repo
`);
  } else if (t === 'mcp') {
    console.log(`
Command: kobean mcp <action> [options]

Summary:
  Universal Cross-Agent MCP Manager. Manages Model Context Protocol connectors across
  Claude Code, Gemini CLI, Antigravity, and OpenAI Codex with zero configuration drift.

Actions:
  list                          Audit active connectors, sync status, and environment variables
  marketplace [category]        Browse 38+ vetted MCP connectors across 6 categories
  search <query>                Search marketplace connectors by name, technology, or provider
  add <name>                    Add a connector preset to .kobean/mcp.json and auto-sync all agents
  remove <name>                 Remove a connector and update agent configuration files
  sync [--global]               Re-export .kobean/mcp.json to .mcp.json, .agents/mcp.json, and .codex/config.toml

Examples:
  bunx kobean-skills mcp
  bunx kobean-skills mcp marketplace databases
  bunx kobean-skills mcp search database
  bunx kobean-skills mcp add postgres
  bunx kobean-skills mcp add supabase
  bunx kobean-skills mcp sync
`);
  } else if (t === 'git' || t === 'pr' || t === 'pr-template') {
    console.log(`
Command: kobean pr-template [dir] / kb-git skill

Summary:
  Git lifecycle management, Conventional Commits, rebase master/main, and GitHub PR workflows.

CLI Helpers:
  pr-template [dir]    Scaffolds clean, elegant .github/pull_request_template.md

Skill Trigger:
  "Use kb-git to create branch feat/webhook-retry, commit with conventional format, rebase on main, and open a PR."

Capabilities:
  • Branch lifecycle: create (feat/*, fix/*), rename, safe local & remote delete
  • Atomic Conventional Commits with betterleaks secret verification
  • Rebase on default branch (main/master) with clean conflict resolution
  • Pull Request creation via 'gh pr create' using clean template
`);
  } else if (t === 'doctor' || t === 'check') {
    console.log(`
Command: kobean doctor

Summary:
  System health and companion tool diagnostic check.

What it inspects:
  • Task Graph: bd (Beads)
  • Security & Leak Prevention: betterleaks
  • Codebase Cartography: graphify
  • Supply Chain & Vulnerabilities: osv-scanner, semgrep
  • Runtime Environments: bun, node, git
  • Supported Agent CLIs: Gemini CLI, Claude CLI, Codex CLI
  • Global Discovery Symlinks: ~/.gemini, ~/.claude, ~/.codex
  • Active MCP Connectors & Agent Sync Status
`);
  } else if (t === 'atlas' || t === 'diagram' || t === 'wiki') {
    console.log(`
Command: kobean atlas <action> [dir] [options]

Summary:
  Deterministic citation verifier, git freshness drift detector, and PR materiality
  pre-flight helper for kb-atlas (docs/atlas/** diagrams, workflows, and deep wikis).

Actions:
  check [dir] [--strict] [--json]     Verify every file:start-end citation exists and is within bounds,
                                      and report stale pages whose cited files changed since headSha.
  status [dir]                        Summarize docs/atlas artifact counts, pinned SHA, and graphify state.
  pr-check [dir] [--base ref] [--json] Evaluate 3-dot merge-base diff materiality for PR delta diagrams.

Examples:
  bunx kobean-skills atlas check
  bunx kobean-skills atlas check --strict
  bunx kobean-skills atlas status
  bunx kobean-skills atlas pr-check --base origin/main --json
`);
  } else if (t === 'skills' || t === 'skill') {
    console.log(`
Command: kobean skills [skill-name]

Summary:
  Inspect the 10 progressive-disclosure entry skills of KobeanSkills.

Usage:
  bunx kobean-skills skills              List all 10 skills with descriptions
  bunx kobean-skills skill <name>        View the complete runbook for a skill

Skills:
  kb-router     Master Classifier & Pipeline Router
  kb-atlas      Codebase Diagrams, Business Workflows & Living Wiki
  kb-spec       Requirements Validation & STRIDE Threat Modeling
  kb-plan       Architecture Planning, Contracts & Task Graph
  kb-build      TDD Implementation & Ponytail Minimal Changes
  kb-ui         High-Craft UI/UX (Impeccable + Taste-Skill Bold)
  kb-review     Differential Review & Multi-Role Verification Gates
  kb-debug      Systematic Root-Cause Debugging & Regressions
  kb-git        Git Branch Lifecycle, Rebase & PR Workflows
  kb-ship       Diátaxis Technical Docs, ADRs & Release Readiness
`);
  } else if (t === 'roles' || t === 'role') {
    console.log(`
Command: kobean roles [phase|role-name|export]

Summary:
  Inspect the 24 specialist role contracts or opt-in export selected roles as native host subagents.

Usage:
  bunx kobean-skills roles                          List all 24 roles organized by lifecycle phase
  bunx kobean-skills roles <phase>                  Filter by phase (discover, document, spec, plan, design, build, debug, verify, ship)
  bunx kobean-skills role <name>                    View the YAML contract for a role (e.g. atlas-architect, backend)
  bunx kobean-skills roles export [--host all|claude|codex|gemini] [--roles r1,r2] [--dir .]
                                                    Compile roles into native host agent files (0 passive tokens until exported)
`);
  } else if (t === 'harness' || t === 'hook' || t === 'exec') {
    console.log(`
Command: kobean harness | hook | exec

Summary:
  Deterministic multi-CLI cache & security harness across Claude Code, Codex CLI, and Gemini CLI.

Usage:
  kobean harness sync [dir] [--json]           Wire .claudeignore, .geminiignore, .claude/settings.json,
                                               .codex/config.toml (24h or ZDR in_memory), .gemini/settings.json
  kobean harness status [dir] [--json]         Report harness sync, ZDR cache policy, and budget mode
  kobean hook pre-tool [--role <r>] [dir]      JSON-stdin PreToolUse guard (exit 2 blocks secrets/freeze/rm -rf)
  kobean exec [--max-lines 25] -- <cmd...>     Secret-redacted 0700 log tee returning <= 25 high-signal lines
`);
  } else if (t === 'evolve') {
    console.log(`
Command: kobean evolve <status|propose|promote|graduate>

Summary:
  Federated cross-repo self-learning with IP/secret firewall and zero-token graduation.

Usage:
  kobean evolve status [--json]                Show telemetry events, tokens saved, global rules (<= 40)
  kobean evolve propose [--json]               List clean patterns seen across >= 2 repos (conf >= 0.90)
  kobean evolve promote [--id <k>|--all]       Promote vetted rules to ~/.kobean/global-memory.yaml
  kobean evolve graduate [--json]              Flag hits >= 10 deterministic rules for CLI code graduation
`);
  } else if (t === 'budget') {
    console.log(`
Command: kobean budget [dir] [--cache-lint] | kobean budget mode <m>

Summary:
  Enforce <= 1,800 passive tokens, <= 600t doctrine-core.md, KV-cache hygiene, and $450/$900 budget zones.

Usage:
  kobean budget [dir] [--cache-lint] [--json]
  kobean budget mode [normal|conserve|survival] [--zdr true|false] [--soft 450] [--hard 900] [dir]
`);
  } else {
    console.log(`No dedicated manual page for '${topic}'. Run 'kobean help' to see all commands.`);
  }
}

function safeSymlink(targetRelative, linkPath, isDir = false) {
  try {
    fs.mkdirSync(path.dirname(linkPath), { recursive: true });
    if (fs.existsSync(linkPath) || fs.lstatSync(linkPath).isSymbolicLink()) {
      try { fs.unlinkSync(linkPath); } catch {}
    }
  } catch {}
  try {
    const type = isDir ? (process.platform === 'win32' ? 'junction' : 'dir') : 'file';
    fs.symlinkSync(targetRelative, linkPath, type);
  } catch (err) {
    // Fallback for Windows without symlink privileges
    const resolvedTarget = path.resolve(path.dirname(linkPath), targetRelative);
    if (fs.existsSync(resolvedTarget)) {
      try {
        fs.cpSync(resolvedTarget, linkPath, { recursive: true, force: true });
      } catch (cpErr) {
        // Ignored
      }
    }
  }
}

function detectProjectProfile(targetDir, personaOverride) {
  const nameFallback = path.basename(targetDir);
  let name = nameFallback;
  const languages = new Set();
  const frameworks = new Set();
  let packageManager = 'npm';
  let archetype = 'cli-library';
  let componentStyle = 'none';
  const commands = { test: '', lint: '', typecheck: '', dev: '' };

  const pkgPath = path.join(targetDir, 'package.json');
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
      if (pkg.name) name = pkg.name;
      const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
      const scripts = pkg.scripts || {};
      if (deps.typescript || fs.existsSync(path.join(targetDir, 'tsconfig.json'))) {
        languages.add('typescript');
      } else {
        languages.add('javascript');
      }
      if (deps.next) frameworks.add('nextjs');
      if (deps.react) frameworks.add('react');
      if (deps.vue) frameworks.add('vue');
      if (deps.svelte) frameworks.add('svelte');
      if (deps.tailwindcss) frameworks.add('tailwind');
      if (deps.hono) frameworks.add('hono');
      if (deps.express) frameworks.add('express');
      if (deps.expo) frameworks.add('expo');
      if (deps.vitest) frameworks.add('vitest');
      if (deps['@playwright/test']) frameworks.add('playwright');

      if (Object.keys(deps).some((d) => d.startsWith('@radix-ui/'))) componentStyle = 'shadcn-radix';
      else if (Object.keys(deps).some((d) => d.startsWith('@base-ui'))) componentStyle = 'base-ui';
      else if (deps.tailwindcss) componentStyle = 'custom-css';

      if (fs.existsSync(path.join(targetDir, 'bun.lock')) || fs.existsSync(path.join(targetDir, 'bun.lockb'))) packageManager = 'bun';
      else if (fs.existsSync(path.join(targetDir, 'pnpm-lock.yaml'))) packageManager = 'pnpm';
      else if (fs.existsSync(path.join(targetDir, 'yarn.lock'))) packageManager = 'yarn';

      if (scripts.test) commands.test = `${packageManager} ${packageManager === 'npm' ? 'run ' : ''}test`;
      if (scripts.lint) commands.lint = `${packageManager} ${packageManager === 'npm' ? 'run ' : ''}lint`;
      if (scripts.typecheck) commands.typecheck = `${packageManager} ${packageManager === 'npm' ? 'run ' : ''}typecheck`;
      if (scripts.dev) commands.dev = `${packageManager} ${packageManager === 'npm' ? 'run ' : ''}dev`;

      if (deps.next || deps.react || deps.vue || deps.svelte) archetype = 'fullstack-web';
      else if (deps.hono || deps.express) archetype = 'backend-api';
      if (deps.expo) archetype = 'mobile-app';
    } catch {}
  }

  if (fs.existsSync(path.join(targetDir, 'go.mod'))) {
    languages.add('go');
    packageManager = 'go';
    if (archetype === 'cli-library') archetype = 'backend-api';
    if (!commands.test) commands.test = 'go test ./...';
  }
  if (fs.existsSync(path.join(targetDir, 'Cargo.toml'))) {
    languages.add('rust');
    packageManager = 'cargo';
    if (!commands.test) commands.test = 'cargo test';
  }
  if (fs.existsSync(path.join(targetDir, 'pyproject.toml'))) {
    languages.add('python');
    packageManager = 'uv';
    if (!commands.test) commands.test = 'pytest';
  }
  if (fs.existsSync(path.join(targetDir, 'Package.swift'))) {
    languages.add('swift');
    packageManager = 'swiftpm';
    archetype = 'mobile-app';
    componentStyle = 'swiftui';
    if (!commands.test) commands.test = 'swift test';
  }
  if (fs.existsSync(path.join(targetDir, 'apps')) && fs.existsSync(path.join(targetDir, 'packages'))) {
    archetype = 'monorepo';
  }

  const validPersonas = new Set(['auto', 'executive', 'designer', 'engineer']);
  const persona = validPersonas.has(personaOverride) ? personaOverride : 'auto';

  return {
    name,
    archetype,
    persona,
    languages: languages.size > 0 ? Array.from(languages) : ['unknown'],
    frameworks: Array.from(frameworks),
    packageManager,
    commands,
    componentStyle,
    budget: {
      mode: 'normal',
      soft_limit_usd: 450,
      hard_limit_usd: 900,
      zdr: false
    }
  };
}

function serializeProjectYaml(profile) {
  const esc = (s) => String(s ?? '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ');
  const fmtArr = (arr) => `[${(arr || []).map((v) => `"${esc(v)}"`).join(', ')}]`;
  const lines = [
    'schema_version: 2',
    'project:',
    `  name: "${esc(profile.name)}"`,
    `  archetype: "${esc(profile.archetype)}"`,
    `  persona: "${esc(profile.persona || 'auto')}"`,
    `  concise: "${esc(profile.concise || 'standard')}"`,
    'stack:',
    `  languages: ${fmtArr(profile.languages)}`,
    `  frameworks: ${fmtArr(profile.frameworks)}`,
    `  package_manager: "${esc(profile.packageManager || '')}"`,
    '  commands:',
    `    test: "${esc(profile.commands && profile.commands.test)}"`,
    `    lint: "${esc(profile.commands && profile.commands.lint)}"`,
    `    typecheck: "${esc(profile.commands && profile.commands.typecheck)}"`,
    `    dev: "${esc(profile.commands && profile.commands.dev)}"`,
    'ui:',
    `  design_spec: "${esc((profile.ui && profile.ui.design_spec) || 'DESIGN.md')}"`,
    `  product_spec: "${esc((profile.ui && profile.ui.product_spec) || 'PRODUCT.md')}"`,
    `  component_style: "${esc(profile.componentStyle || (profile.ui && profile.ui.component_style) || 'none')}"`,
    `  dev_url: "${esc((profile.ui && profile.ui.dev_url) || 'http://localhost:3000')}"`,
    'budget:',
    `  mode: "${esc((profile.budget && profile.budget.mode) || 'normal')}"`,
    `  soft_limit_usd: ${Number((profile.budget && profile.budget.soft_limit_usd) ?? 450)}`,
    `  hard_limit_usd: ${Number((profile.budget && profile.budget.hard_limit_usd) ?? 900)}`,
    `  zdr: ${Boolean(profile.budget && profile.budget.zdr)}`
  ];

  const freezeList = Array.isArray(profile.freeze) ? profile.freeze : [];
  if (freezeList.length === 0) {
    lines.push('freeze: []');
  } else {
    lines.push('freeze:');
    for (const g of freezeList) lines.push(`  - "${esc(g)}"`);
  }

  const glossary = profile.glossary && typeof profile.glossary === 'object' ? profile.glossary : {};
  const glossaryKeys = Object.keys(glossary);
  if (glossaryKeys.length === 0) {
    lines.push('glossary: {}');
  } else {
    lines.push('glossary:');
    for (const k of glossaryKeys) {
      lines.push(`  "${esc(k)}": "${esc(glossary[k])}"`);
    }
  }

  const overrides = profile.roleOverrides && typeof profile.roleOverrides === 'object' ? profile.roleOverrides : {};
  const roleKeys = Object.keys(overrides);
  if (roleKeys.length === 0) {
    lines.push('role_overrides: {}');
  } else {
    lines.push('role_overrides:');
    for (const r of roleKeys) {
      lines.push(`  ${r}:`);
      const wa = overrides[r].writes_add || [];
      const fa = overrides[r].forbidden_add || [];
      if (wa.length > 0) lines.push(`    writes_add: ${fmtArr(wa)}`);
      if (fa.length > 0) lines.push(`    forbidden_add: ${fmtArr(fa)}`);
    }
  }

  lines.push('');
  return lines.join('\n');
}

function runInit(rawArgs) {
  const rest = Array.isArray(rawArgs) ? rawArgs : (rawArgs ? [rawArgs] : []);
  let targetDirArg = '.';
  let isUpgrade = false;
  let personaOverride = null;
  let asJson = false;
  let withHarness = false;

  for (let i = 0; i < rest.length; i++) {
    const a = rest[i];
    if (a === '--upgrade') isUpgrade = true;
    else if (a === '--json') asJson = true;
    else if (a === '--harness') withHarness = true;
    else if (a === '--persona' && rest[i + 1]) {
      personaOverride = rest[++i];
    } else if (!a.startsWith('-')) {
      targetDirArg = a;
    }
  }

  const targetDir = path.resolve(process.cwd(), targetDirArg || '.');
  if (!asJson) {
    console.log(`==> ${isUpgrade ? 'Upgrading' : 'Initializing'} KobeanSkills in: ${targetDir}`);
  }

  const kobeanDir = path.join(targetDir, '.kobean');
  fs.mkdirSync(kobeanDir, { recursive: true });

  // 1. Copy engine items into .kobean/ (never touching project.yaml, memory.yaml, mcp.json, constitution.md)
  const items = ['doctrine.md', 'doctrine-core.md', 'GUIDE.md', 'roles', 'references', 'templates', 'skills', 'rules', 'SOURCES.md'];
  if (PKG_ROOT !== kobeanDir) {
    for (const item of items) {
      const src = path.join(PKG_ROOT, item);
      const dest = path.join(kobeanDir, item);
      if (fs.existsSync(src)) {
        try {
          fs.rmSync(dest, { recursive: true, force: true });
        } catch {}
        fs.cpSync(src, dest, { recursive: true, force: true });
      }
    }
    // Copy zero-dep CLI into .kobean/bin/kobean.js for fast offline PreToolUse hooks & kobean exec
    const cliSrc = path.join(PKG_ROOT, 'bin', 'kobean.js');
    if (fs.existsSync(cliSrc)) {
      const cliBinDir = path.join(kobeanDir, 'bin');
      fs.mkdirSync(cliBinDir, { recursive: true });
      const cliDest = path.join(cliBinDir, 'kobean.js');
      fs.copyFileSync(cliSrc, cliDest);
      try { fs.chmodSync(cliDest, 0o755); } catch {}
    }
  }

  // 1b. Auto-detect stack and create .kobean/project.yaml & .kobean/memory.yaml if absent (preserve on upgrade)
  const profile = detectProjectProfile(targetDir, personaOverride);
  const projectYamlPath = path.join(kobeanDir, 'project.yaml');
  let projectCreated = false;
  if (!fs.existsSync(projectYamlPath)) {
    fs.writeFileSync(projectYamlPath, serializeProjectYaml(profile), 'utf-8');
    projectCreated = true;
  }

  const memoryYamlPath = path.join(kobeanDir, 'memory.yaml');
  let memoryCreated = false;
  if (!fs.existsSync(memoryYamlPath)) {
    fs.writeFileSync(
      memoryYamlPath,
      'schema_version: 2\nmax_entries: 30\ncompaction_policy: "dedupe-decay-and-promote-to-constitution"\nentries: []\n',
      'utf-8'
    );
    memoryCreated = true;
  }

  // 2. Wire Antigravity (.agents/), Claude (.claude/), and Codex (.codex/)
  const skillsDir = path.join(kobeanDir, 'skills');
  if (fs.existsSync(skillsDir)) {
    const skillEntries = fs.readdirSync(skillsDir);
    for (const s of skillEntries) {
      if (s.startsWith('kb-') && fs.statSync(path.join(skillsDir, s)).isDirectory()) {
        safeSymlink(`../../.kobean/skills/${s}`, path.join(targetDir, '.agents', 'skills', s), true);
        safeSymlink(`../../.kobean/skills/${s}`, path.join(targetDir, '.claude', 'skills', s), true);
        safeSymlink(`../../.kobean/skills/${s}`, path.join(targetDir, '.codex', 'skills', s), true);
      }
    }
  }
  safeSymlink('../../.kobean/rules/AGENTS.md', path.join(targetDir, '.agents', 'rules', 'kobean.md'), false);

  // 3. Wire workspace rules (AGENTS.md, CLAUDE.md, GEMINI.md)
  const ruleLine = 'For every task, follow .kobean/doctrine.md and route workflows through the kb-* skills.';
  for (const ruleFile of ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md']) {
    const fullPath = path.join(targetDir, ruleFile);
    if (!fs.existsSync(fullPath)) {
      safeSymlink('.kobean/rules/AGENTS.md', fullPath, false);
    } else {
      try {
        const content = fs.readFileSync(fullPath, 'utf-8');
        if (!content.includes('kb-router')) {
          fs.appendFileSync(fullPath, `\n\n<!-- KobeanSkills -->\n${ruleLine}\n`, 'utf-8');
        }
      } catch {}
    }
  }

  // 4. Wire Cross-Agent MCP connectors (preserve existing .kobean/mcp.json)
  const targetMcp = path.join(kobeanDir, 'mcp.json');
  const templateMcp = path.join(kobeanDir, 'templates', 'mcp.json');
  if (!fs.existsSync(targetMcp) && fs.existsSync(templateMcp)) {
    try {
      fs.copyFileSync(templateMcp, targetMcp);
    } catch {}
  }
  try {
    syncMcpConfigs(targetDir, false);
  } catch {}
  let harnessSynced = false;
  if (withHarness) {
    try {
      syncHarnessConfigs(targetDir, { silent: true });
      harnessSynced = true;
    } catch {}
  }

  // 5. Wire GitHub Pull Request template
  const prDir = path.join(targetDir, '.github');
  const prTarget = path.join(prDir, 'pull_request_template.md');
  const prAlt = path.join(prDir, 'PULL_REQUEST_TEMPLATE.md');
  const prSource = path.join(kobeanDir, 'templates', 'PULL_REQUEST_TEMPLATE.md');
  if (!fs.existsSync(prTarget) && !fs.existsSync(prAlt) && fs.existsSync(prSource)) {
    fs.mkdirSync(prDir, { recursive: true });
    try {
      fs.copyFileSync(prSource, prTarget);
    } catch {}
  }

  if (asJson) {
    console.log(JSON.stringify({ status: 'ok', targetDir, upgraded: isUpgrade, projectCreated, memoryCreated, harnessSynced, profile }, null, 2));
    return;
  }

  console.log('  [ok] Installed self-contained .kobean/ engine (10 skills, 24 roles, doctrine)');
  console.log(`  [ok] ${projectCreated ? 'Auto-detected stack into' : 'Preserved existing'} .kobean/project.yaml (${profile.archetype}, persona=${profile.persona})`);
  console.log(`  [ok] ${memoryCreated ? 'Initialized' : 'Preserved existing'} .kobean/memory.yaml (bounded <=30 scoped learnings)`);
  console.log('  [ok] Wired Antigravity (.agents/), Claude (.claude/), Codex (.codex/), MCP configs & PR template');
  console.log('==> Next Compass:');
  console.log('    1) Run `kobean status` for your 1-screen org dashboard');
  console.log('    2) Add UI MCPs with `kobean mcp marketplace design` (figma-context, agentation, shadcn, 21st-dev)');
  console.log('    3) Start building by describing your goal — kb-router selects the right tier and roles automatically.');
}

function runInstall() {
  console.log('==> Running global KobeanSkills installation...');
  const installScript = path.join(PKG_ROOT, 'scripts', 'install.sh');
  const res = spawnSync('bash', [installScript], { stdio: 'inherit' });
  if (res.status !== 0) {
    process.exit(res.status || 1);
  }
}

// Helpers for MCP Management
function extractEnvVars(obj) {
  const vars = new Set();
  function traverse(item) {
    if (typeof item === 'string') {
      const regex = /\$\{([A-Z0-9_]+)(?::-([^}]+))?\}/g;
      let m;
      while ((m = regex.exec(item)) !== null) {
        vars.add(m[1]);
      }
    } else if (Array.isArray(item)) {
      for (const el of item) traverse(el);
    } else if (item && typeof item === 'object') {
      for (const val of Object.values(item)) traverse(val);
    }
  }
  traverse(obj);
  return Array.from(vars);
}

function loadDotEnv(projectDir) {
  const envPath = path.join(projectDir, '.env');
  const envVars = {};
  if (fs.existsSync(envPath)) {
    try {
      const content = fs.readFileSync(envPath, 'utf-8');
      for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx > 0) {
          const key = trimmed.slice(0, eqIdx).trim();
          let val = trimmed.slice(eqIdx + 1).trim();
          if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
            val = val.slice(1, -1);
          }
          envVars[key] = val;
        }
      }
    } catch {}
  }
  return envVars;
}

function findMcpConfigFile(targetDir) {
  const kobeanMcp = path.join(targetDir, '.kobean', 'mcp.json');
  if (fs.existsSync(kobeanMcp)) return kobeanMcp;

  const rootMcp = path.join(targetDir, '.mcp.json');
  if (fs.existsSync(rootMcp)) return rootMcp;

  return null;
}

function loadMcpConfig(targetDir) {
  const file = findMcpConfigFile(targetDir);
  if (!file) {
    return { path: path.join(targetDir, '.kobean', 'mcp.json'), servers: {}, exists: false };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(file, 'utf-8'));
    return {
      path: file,
      servers: raw.mcpServers || {},
      raw,
      exists: true
    };
  } catch (err) {
    console.error(`[error] Failed to parse ${file}: ${err.message}`);
    return { path: file, servers: {}, exists: false };
  }
}

function getKobeanHome() {
  return process.env.KOBEAN_HOME ? path.resolve(process.env.KOBEAN_HOME) : path.join(os.homedir(), '.kobean');
}

function sortObjectKeys(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return obj;
  const sorted = {};
  for (const k of Object.keys(obj).sort()) {
    sorted[k] = sortObjectKeys(obj[k]);
  }
  return sorted;
}

function sortMcpServersDeterministically(mcpServers) {
  const out = {};
  for (const name of Object.keys(mcpServers || {}).sort()) {
    const cfg = mcpServers[name];
    if (!cfg || typeof cfg !== 'object') {
      out[name] = cfg;
      continue;
    }
    const ordered = {};
    for (const k of Object.keys(cfg).sort()) {
      ordered[k] = k === 'env' ? sortObjectKeys(cfg.env) : cfg[k];
    }
    out[name] = ordered;
  }
  return out;
}

function computeMcpSchemaHash(targetDir) {
  const cfg = loadMcpConfig(targetDir);
  const sorted = sortMcpServersDeterministically(cfg.servers || {});
  if (Object.keys(sorted).length === 0) return 'none';
  return 'sha256:' + crypto.createHash('sha256').update(JSON.stringify(sorted)).digest('hex');
}

function serializeCodexToml(mcpServers) {
  const orderedServers = sortMcpServersDeterministically(mcpServers);
  let toml = '';
  for (const [name, cfg] of Object.entries(orderedServers)) {
    toml += `[mcp_servers.${name}]\n`;
    if (cfg.url) {
      toml += `url = ${JSON.stringify(cfg.url)}\n`;
    }
    if (cfg.command) {
      toml += `command = ${JSON.stringify(cfg.command)}\n`;
    }
    if (Array.isArray(cfg.args)) {
      toml += `args = ${JSON.stringify(cfg.args)}\n`;
    }
    if (cfg.cwd) {
      toml += `cwd = ${JSON.stringify(cfg.cwd)}\n`;
    }
    if (cfg.env && Object.keys(cfg.env).length > 0) {
      toml += `\n[mcp_servers.${name}.env]\n`;
      for (const [k, v] of Object.entries(cfg.env)) {
        toml += `${k} = ${JSON.stringify(String(v))}\n`;
      }
    }
    toml += '\n';
  }
  return toml.trim();
}

function updateTomlWithMcpServers(existingContent, mcpServers) {
  const lines = existingContent.split('\n');
  const preservedLines = [];
  let skipping = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const match = line.match(/^\[([^\]]+)\]/);
    if (match) {
      const section = match[1];
      if (section.startsWith('mcp_servers.')) {
        skipping = true;
      } else {
        skipping = false;
      }
    }
    if (!skipping) {
      preservedLines.push(line);
    }
  }

  let base = preservedLines.join('\n').trim();
  const mcpToml = serializeCodexToml(mcpServers);
  if (base.length > 0) {
    return base + '\n\n# KobeanSkills Managed MCP Servers\n' + mcpToml + '\n';
  }
  return '# KobeanSkills Managed MCP Servers\n' + mcpToml + '\n';
}

function runMcpSync(targetDirArg, isGlobal = false) {
  const targetDir = path.resolve(process.cwd(), targetDirArg || '.');
  let configData = loadMcpConfig(targetDir);

  if (!configData.exists) {
    const templatePath = path.join(PKG_ROOT, 'templates', 'mcp.json');
    if (fs.existsSync(templatePath)) {
      const destDir = path.join(targetDir, '.kobean');
      fs.mkdirSync(destDir, { recursive: true });
      fs.copyFileSync(templatePath, path.join(destDir, 'mcp.json'));
      configData = loadMcpConfig(targetDir);
      console.log(`[info] Initialized .kobean/mcp.json from template.`);
    } else {
      console.error('[error] No MCP configuration found in .kobean/mcp.json or .mcp.json.');
      process.exit(1);
    }
  }

  const servers = sortMcpServersDeterministically(configData.servers);
  const count = Object.keys(servers).length;
  console.log(`==> Synchronizing ${count} MCP server(s) across all supported agents...\n`);

  const formattedJson = JSON.stringify(
    {
      $schema: 'https://json.schemastore.org/mcp-server-config.json',
      mcpServers: servers
    },
    null,
    2
  );

  // 1. Claude Code: .mcp.json in target repo
  const claudePath = path.join(targetDir, '.mcp.json');
  fs.writeFileSync(claudePath, formattedJson + '\n', 'utf-8');
  console.log(`  [✓] Claude Code:         .mcp.json`);

  // 2. Antigravity: .agents/mcp.json
  const agyDir = path.join(targetDir, '.agents');
  fs.mkdirSync(agyDir, { recursive: true });
  fs.writeFileSync(path.join(agyDir, 'mcp.json'), formattedJson + '\n', 'utf-8');
  console.log(`  [✓] Antigravity:         .agents/mcp.json`);

  // 3. Gemini CLI: .gemini/mcp_config.json
  const geminiDir = path.join(targetDir, '.gemini');
  fs.mkdirSync(geminiDir, { recursive: true });
  fs.writeFileSync(path.join(geminiDir, 'mcp_config.json'), formattedJson + '\n', 'utf-8');
  console.log(`  [✓] Gemini CLI:          .gemini/mcp_config.json`);

  // 4. Codex CLI: .codex/config.toml
  const codexDir = path.join(targetDir, '.codex');
  fs.mkdirSync(codexDir, { recursive: true });
  const codexTomlPath = path.join(codexDir, 'config.toml');
  let existingCodex = '';
  if (fs.existsSync(codexTomlPath)) {
    existingCodex = fs.readFileSync(codexTomlPath, 'utf-8');
  }
  const updatedCodex = updateTomlWithMcpServers(existingCodex, servers);
  fs.writeFileSync(codexTomlPath, updatedCodex, 'utf-8');
  console.log(`  [✓] Codex CLI:           .codex/config.toml`);

  // 5. Global sync if requested
  if (isGlobal) {
    console.log('\n==> Applying global MCP sync to user home directories:');
    const home = os.homedir();

    // Global Gemini / Antigravity
    const globalGeminiMcp = path.join(home, '.gemini', 'config', 'mcp_config.json');
    if (fs.existsSync(globalGeminiMcp)) {
      try {
        const raw = JSON.parse(fs.readFileSync(globalGeminiMcp, 'utf-8'));
        raw.mcpServers = { ...(raw.mcpServers || {}), ...servers };
        fs.writeFileSync(globalGeminiMcp, JSON.stringify(raw, null, 2) + '\n', 'utf-8');
        console.log(`  [✓] Global Antigravity / Gemini: ~/.gemini/config/mcp_config.json`);
      } catch (err) {
        console.log(`  [!] Could not merge global Gemini config: ${err.message}`);
      }
    }

    // Global Codex
    const globalCodexToml = path.join(home, '.codex', 'config.toml');
    if (fs.existsSync(globalCodexToml)) {
      try {
        const existing = fs.readFileSync(globalCodexToml, 'utf-8');
        const updated = updateTomlWithMcpServers(existing, servers);
        fs.writeFileSync(globalCodexToml, updated, 'utf-8');
        console.log(`  [✓] Global Codex CLI:            ~/.codex/config.toml`);
      } catch (err) {
        console.log(`  [!] Could not merge global Codex config: ${err.message}`);
      }
    }
  }

  // Audit environment variables
  const dotEnv = loadDotEnv(targetDir);
  const referencedVars = extractEnvVars(servers);
  if (referencedVars.length > 0) {
    console.log('\nEnvironment Variable Audit:');
    for (const v of referencedVars) {
      const isSet = Boolean(process.env[v] || dotEnv[v]);
      const source = process.env[v] ? 'environment' : dotEnv[v] ? '.env file' : 'missing';
      if (isSet) {
        console.log(`  [✓] \${${v}} is provided (${source})`);
      } else {
        console.log(`  [!] \${${v}} is NOT set (agents may fail when calling servers that require it)`);
      }
    }
  }

  console.log('\n[ok] MCP synchronization complete! Zero drift between Claude, Gemini, Antigravity, and Codex.');
}

function runMcpList(targetDirArg) {
  const targetDir = path.resolve(process.cwd(), targetDirArg || '.');
  const configData = loadMcpConfig(targetDir);

  console.log(`==> KobeanSkills Cross-Agent MCP Status:`);
  console.log(`  Target Directory: ${targetDir}`);
  console.log(`  Config file:      ${configData.exists ? configData.path : 'None found (run: kobean mcp add <preset>)'}\n`);

  if (!configData.exists || Object.keys(configData.servers).length === 0) {
    console.log('No MCP servers currently configured.');
    console.log('\nQuick Start:');
    console.log('  bunx kobean-skills mcp add postgres      # Add Postgres DB connector');
    console.log('  bunx kobean-skills mcp add supabase      # Add Supabase connector');
    console.log('  bunx kobean-skills mcp add github        # Add GitHub repository tools');
    console.log('  bunx kobean-skills mcp marketplace       # Browse 38+ marketplace connectors\n');
    return;
  }

  const dotEnv = loadDotEnv(targetDir);
  console.log('Active MCP Servers:');
  for (const [name, cfg] of Object.entries(configData.servers)) {
    const cmdStr = cfg.url
      ? `HTTP ${cfg.url}`
      : `${cfg.command || ''} ${(cfg.args || []).join(' ')}`.trim();
    console.log(`\n  • [${name}]`);
    console.log(`    Endpoint: ${cmdStr}`);
    const vars = extractEnvVars(cfg);
    if (vars.length > 0) {
      const varStatus = vars
        .map((v) => {
          const isSet = Boolean(process.env[v] || dotEnv[v]);
          return isSet ? `\${${v}}: [✓]` : `\${${v}}: [MISSING]`;
        })
        .join(', ');
      console.log(`    Env Vars: ${varStatus}`);
    }
  }

  console.log('\nAgent Sync Status:');
  const claudeOk = fs.existsSync(path.join(targetDir, '.mcp.json'));
  const agyOk = fs.existsSync(path.join(targetDir, '.agents', 'mcp.json'));
  const geminiOk = fs.existsSync(path.join(targetDir, '.gemini', 'mcp_config.json'));
  const codexOk = fs.existsSync(path.join(targetDir, '.codex', 'config.toml'));

  console.log(`  Claude Code (.mcp.json):            ${claudeOk ? '[✓] In sync' : '[ ] Not synced (run: kobean mcp sync)'}`);
  console.log(`  Antigravity (.agents/mcp.json):     ${agyOk ? '[✓] In sync' : '[ ] Not synced (run: kobean mcp sync)'}`);
  console.log(`  Gemini CLI (.gemini/mcp_config.json): ${geminiOk ? '[✓] In sync' : '[ ] Not synced (run: kobean mcp sync)'}`);
  console.log(`  Codex CLI (.codex/config.toml):     ${codexOk ? '[✓] In sync' : '[ ] Not synced (run: kobean mcp sync)'}`);
}

function runMcpMarketplace(filterCategory) {
  const totalCount = Object.keys(MCP_PRESETS).length;
  console.log('\n============================================================');
  console.log(`  KOBEANSKILLS MCP MARKETPLACE & DIRECTORY (${totalCount} CONNECTORS)`);
  console.log('============================================================\n');

  const categories = {};
  for (const [id, item] of Object.entries(MCP_PRESETS)) {
    const cat = item.category || 'Other';
    if (!categories[cat]) categories[cat] = [];
    categories[cat].push(item);
  }

  const selectedCategory = filterCategory ? filterCategory.toLowerCase().trim() : null;

  for (const [catName, items] of Object.entries(categories)) {
    if (selectedCategory) {
      const matchCat = catName.toLowerCase().includes(selectedCategory) ||
        selectedCategory.split(/\s+/).some(w => w.length > 2 && catName.toLowerCase().includes(w));
      if (!matchCat) {
        continue;
      }
    }

    console.log(`\x1b[1m\x1b[33m▶ ${catName.toUpperCase()} (${items.length})\x1b[0m`);
    console.log('------------------------------------------------------------');
    for (const p of items) {
      const envStr = p.requiredEnv.length > 0 ? `[Requires: ${p.requiredEnv.join(', ')}]` : '[Zero Config]';
      const transport = p.config.url
        ? `Remote URL: ${p.config.url}`
        : `Command: ${p.config.command} ${(p.config.args || []).slice(0, 3).join(' ')}...`;
      console.log(`  • \x1b[36m${p.name.padEnd(16)}\x1b[0m ${p.description}`);
      console.log(`    \x1b[90m${transport}  ${envStr}\x1b[0m`);
    }
    console.log('');
  }

  console.log('------------------------------------------------------------');
  console.log('Quick Install:');
  console.log('  bunx kobean-skills mcp add <name>');
  console.log('  (e.g., bunx kobean-skills mcp add supabase)');
  console.log('\nSearch Marketplace:');
  console.log('  bunx kobean-skills mcp search <query>');
  console.log('  (e.g., bunx kobean-skills mcp search database)\n');
}

function runMcpSearch(query) {
  if (!query) {
    console.log('[error] Please specify a search query. Example: kobean mcp search database');
    return;
  }

  const q = query.toLowerCase().trim();
  const matches = [];

  for (const [id, item] of Object.entries(MCP_PRESETS)) {
    const fullText = `${item.name} ${item.category} ${item.description} ${(item.config.args || []).join(' ')}`.toLowerCase();
    if (fullText.includes(q)) {
      matches.push(item);
    }
  }

  console.log(`\n==> MCP Marketplace Search Results for '${query}' (${matches.length} matches):\n`);

  if (matches.length === 0) {
    console.log(`  No matching connectors found for '${query}'.`);
    console.log('\nTip: Browse the full catalog with:');
    console.log('  bunx kobean-skills mcp marketplace');
    console.log('\nOr add any custom package using:');
    console.log('  bunx kobean-skills mcp add <name>');
    return;
  }

  for (const m of matches) {
    const envStr = m.requiredEnv.length > 0 ? `(Requires: ${m.requiredEnv.join(', ')})` : '(Zero Config)';
    console.log(`  • \x1b[36m${m.name.padEnd(16)}\x1b[0m [${m.category}] ${envStr}`);
    console.log(`    ${m.description}`);
    console.log(`    \x1b[32mbunx kobean-skills mcp add ${m.name}\x1b[0m\n`);
  }
}

function runMcpAdd(presetName, targetDirArg) {
  if (!presetName) {
    console.error('[error] Missing preset name. Example: kobean mcp add postgres');
    runMcpMarketplace();
    process.exit(1);
  }

  const targetDir = path.resolve(process.cwd(), targetDirArg || '.');
  const presetKey = presetName.toLowerCase();
  let preset = MCP_PRESETS[presetKey];

  if (!preset) {
    console.log(`[info] '${presetName}' is not in standard marketplace catalog.`);
    console.log('Searching for close matches...');
    const matches = Object.keys(MCP_PRESETS).filter((k) => k.includes(presetKey) || presetKey.includes(k));
    if (matches.length > 0) {
      console.log(`\nDid you mean:`);
      for (const m of matches) {
        console.log(`  bunx kobean-skills mcp add ${m}`);
      }
      console.log('');
      process.exit(1);
    }

    console.log(`[info] Configuring '${presetName}' as custom MCP server...`);
    preset = {
      name: presetName,
      category: 'Custom',
      description: `Custom MCP connector: ${presetName}`,
      config: {
        command: 'npx',
        args: ['-y', presetName]
      },
      requiredEnv: [],
      sampleEnv: ''
    };
  }

  const configData = loadMcpConfig(targetDir);
  const mcpPath = configData.path;
  const servers = { ...configData.servers, [preset.name]: preset.config };

  fs.mkdirSync(path.dirname(mcpPath), { recursive: true });
  fs.writeFileSync(
    mcpPath,
    JSON.stringify(
      {
        $schema: 'https://json.schemastore.org/mcp-server-config.json',
        mcpServers: servers
      },
      null,
      2
    ) + '\n',
    'utf-8'
  );

  console.log(`==> [✓] Added connector '${preset.name}' to ${mcpPath}`);
  if (preset.sampleEnv) {
    console.log(`\nNote: If required, configure the environment variable:`);
    console.log(`  ${preset.sampleEnv.replace('\n', '\n  ')}`);
  }

  // Auto-sync across all agent files
  runMcpSync(targetDir);
}

function runMcpRemove(serverName, targetDirArg) {
  if (!serverName) {
    console.error('[error] Missing server name to remove. Example: kobean mcp remove postgres');
    process.exit(1);
  }

  const targetDir = path.resolve(process.cwd(), targetDirArg || '.');
  const configData = loadMcpConfig(targetDir);

  if (!configData.servers[serverName]) {
    console.error(`[error] Server '${serverName}' is not present in ${configData.path}`);
    process.exit(1);
  }

  delete configData.servers[serverName];
  fs.writeFileSync(
    configData.path,
    JSON.stringify(
      {
        $schema: 'https://json.schemastore.org/mcp-server-config.json',
        mcpServers: configData.servers
      },
      null,
      2
    ) + '\n',
    'utf-8'
  );

  console.log(`==> [✓] Removed '${serverName}' from ${configData.path}`);
  runMcpSync(targetDir);
}

function probeLocalJson(urlStr, timeoutMs = 800) {
  return new Promise((resolve) => {
    try {
      const parsed = new URL(urlStr);
      const mod = parsed.protocol === 'https:' ? require('https') : require('http');
      const req = mod.get(parsed, { timeout: timeoutMs }, (res) => {
        let body = '';
        res.on('data', (chunk) => { body += chunk; });
        res.on('end', () => {
          if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
            try {
              resolve({ ok: true, data: JSON.parse(body) });
            } catch {
              resolve({ ok: false, reason: 'invalid-json' });
            }
          } else {
            resolve({ ok: false, reason: `http-${res.statusCode}` });
          }
        });
      });
      req.on('timeout', () => { req.destroy(); resolve({ ok: false, reason: 'timeout' }); });
      req.on('error', () => resolve({ ok: false, reason: 'unreachable' }));
    } catch {
      resolve({ ok: false, reason: 'invalid-url' });
    }
  });
}

async function runDoctorLocal(jsonOutput = false) {
  const ollamaBase = (process.env.OLLAMA_HOST || 'http://127.0.0.1:11434').replace(/\/$/, '');
  const ollamaUrl = ollamaBase.startsWith('http') ? ollamaBase : `http://${ollamaBase}`;
  const lmStudioBase = (process.env.LMSTUDIO_URL || 'http://127.0.0.1:1234').replace(/\/$/, '');

  let ollamaCli = false;
  try {
    execSync('ollama --version', { stdio: 'ignore' });
    ollamaCli = true;
  } catch {}

  const [ollamaRes, lmRes] = await Promise.all([
    probeLocalJson(`${ollamaUrl}/api/tags`),
    probeLocalJson(`${lmStudioBase}/v1/models`)
  ]);

  const ollamaModels = ollamaRes.ok && Array.isArray(ollamaRes.data.models)
    ? ollamaRes.data.models.map((m) => m.name).filter(Boolean)
    : [];
  const lmModels = lmRes.ok && Array.isArray(lmRes.data.data)
    ? lmRes.data.data.map((m) => m.id).filter(Boolean)
    : [];

  const summary = {
    ollama: { cliInstalled: ollamaCli, endpoint: ollamaUrl, running: ollamaRes.ok, models: ollamaModels },
    lmStudio: { endpoint: lmStudioBase, running: lmRes.ok, models: lmModels },
    guide: 'docs/local-models.md'
  };

  if (jsonOutput) {
    console.log(JSON.stringify(summary, null, 2));
    return;
  }

  console.log('\nLocal Coding Model Runtimes (--local):');
  console.log(`  Ollama CLI:         ${ollamaCli ? '[✓] Installed' : '[ ] Not installed (https://ollama.com)'}`);
  console.log(`  Ollama Server:      ${ollamaRes.ok ? `[✓] Running at ${ollamaUrl} (${ollamaModels.length} model(s))` : `[ ] Not reachable at ${ollamaUrl}`}`);
  if (ollamaModels.length > 0) {
    console.log(`    Models:           ${ollamaModels.slice(0, 8).join(', ')}${ollamaModels.length > 8 ? ` (+${ollamaModels.length - 8} more)` : ''}`);
  }
  console.log(`  LM Studio Server:   ${lmRes.ok ? `[✓] Running at ${lmStudioBase} (${lmModels.length} model(s))` : `[ ] Not reachable at ${lmStudioBase}`}`);
  if (lmModels.length > 0) {
    console.log(`    Models:           ${lmModels.slice(0, 8).join(', ')}${lmModels.length > 8 ? ` (+${lmModels.length - 8} more)` : ''}`);
  }
  console.log('  Setup Guide:        docs/local-models.md (Claude Code, Codex CLI & Hybrid Local+Cloud)');
}

function runDoctor(doctorArgs = []) {
  const checkLocal = doctorArgs.includes('--local');
  const jsonOutput = doctorArgs.includes('--json');

  if (checkLocal && jsonOutput) {
    runDoctorLocal(true);
    return;
  }

  console.log('==> Checking KobeanSkills environment and companion tools:\n');

  const tools = [
    { name: 'bd (Beads)', cmd: 'bd --version', install: 'npm install -g @beads/bd OR brew install bd' },
    { name: 'betterleaks', cmd: 'betterleaks --version', install: 'brew install betterleaks' },
    { name: 'graphify', cmd: 'graphify --help', install: 'uv tool install graphifyy' },
    { name: 'osv-scanner', cmd: 'osv-scanner --version', install: 'brew install osv-scanner' },
    { name: 'semgrep', cmd: 'semgrep --version', install: 'brew install semgrep' },
    { name: 'd2 (optional)', cmd: 'd2 --version', install: 'brew install d2' },
    { name: 'mmdc (optional)', cmd: 'mmdc --version', install: 'npm install -g @mermaid-js/mermaid-cli' },
    { name: 'bun', cmd: 'bun --version', install: 'curl -fsSL https://bun.sh/install | bash' },
    { name: 'node', cmd: 'node --version', install: 'https://nodejs.org' },
    { name: 'git', cmd: 'git --version', install: 'brew install git' }
  ];

  for (const t of tools) {
    try {
      execSync(t.cmd, { stdio: 'ignore' });
      console.log(`  [✓] ${t.name} is installed`);
    } catch {
      console.log(`  [✗] ${t.name} is missing (Install: ${t.install})`);
    }
  }

  console.log('\nSupported Agent CLIs:');
  const agentClis = [
    { name: 'Gemini CLI', cmd: 'gemini --version' },
    { name: 'Claude CLI', cmd: 'claude --version' },
    { name: 'Codex CLI', cmd: 'codex --version' }
  ];
  for (const a of agentClis) {
    try {
      execSync(a.cmd, { stdio: 'ignore' });
      console.log(`  [✓] ${a.name} is installed`);
    } catch {
      console.log(`  [ ] ${a.name} is not installed (optional)`);
    }
  }

  console.log('\nGlobal Discovery:');
  const home = os.homedir();
  const geminiRule = path.join(home, '.gemini', 'GEMINI.md');
  const agyPlugin = path.join(home, '.gemini', 'config', 'plugins', 'kobean-skills');
  const claudeRule = path.join(home, '.claude', 'CLAUDE.md');
  const codexRule = path.join(home, '.codex', 'AGENTS.md');
  console.log(`  Gemini CLI:         ${fs.existsSync(geminiRule) ? '[✓] Active (~/.gemini/GEMINI.md)' : '[ ] Not registered'}`);
  console.log(`  Antigravity plugin: ${fs.existsSync(agyPlugin) ? '[✓] Active (~/.gemini/config/plugins/)' : '[ ] Not registered'}`);
  console.log(`  Claude CLI:         ${fs.existsSync(claudeRule) ? '[✓] Active (~/.claude/CLAUDE.md)' : '[ ] Not registered'}`);
  console.log(`  Codex CLI:          ${fs.existsSync(codexRule) ? '[✓] Active (~/.codex/AGENTS.md)' : '[ ] Not registered'}`);

  console.log('\nMCP Connectors Status:');
  const targetDir = process.cwd();
  const configData = loadMcpConfig(targetDir);
  if (configData.exists) {
    const sCount = Object.keys(configData.servers).length;
    console.log(`  Source config:      [✓] ${configData.path} (${sCount} servers)`);
    const claudeOk = fs.existsSync(path.join(targetDir, '.mcp.json'));
    const agyOk = fs.existsSync(path.join(targetDir, '.agents', 'mcp.json'));
    const codexOk = fs.existsSync(path.join(targetDir, '.codex', 'config.toml'));
    console.log(`  Claude Code sync:   ${claudeOk ? '[✓] .mcp.json' : '[ ] Missing (run: kobean mcp sync)'}`);
    console.log(`  Antigravity sync:   ${agyOk ? '[✓] .agents/mcp.json' : '[ ] Missing (run: kobean mcp sync)'}`);
    console.log(`  Codex CLI sync:     ${codexOk ? '[✓] .codex/config.toml' : '[ ] Missing (run: kobean mcp sync)'}`);
  } else {
    console.log(`  Source config:      [ ] Not configured in this project (run: kobean mcp add <preset>)`);
  }

  if (checkLocal) {
    runDoctorLocal(false);
  }
}

function runDocs() {
  const docPath = path.join(PKG_ROOT, 'docs', 'index.html');
  if (fs.existsSync(docPath)) {
    console.log(`==> Opening documentation page in your default browser: ${docPath}`);
    const startCmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'start' : 'xdg-open';
    spawnSync(startCmd, [docPath], { stdio: 'inherit' });
  } else {
    console.error(`[error] Could not locate docs/index.html at ${docPath}`);
  }
}

function runGuide() {
  const guidePath = path.join(PKG_ROOT, 'GUIDE.md');
  if (fs.existsSync(guidePath)) {
    console.log(fs.readFileSync(guidePath, 'utf-8'));
  } else {
    console.log('==> Guide file not found. Visit https://github.com/thienng-it/KobeanSkills for documentation.');
  }
}

function runPrTemplate(targetDirArg) {
  const targetDir = path.resolve(process.cwd(), targetDirArg || '.');
  const templateSrc = path.join(PKG_ROOT, 'templates', 'PULL_REQUEST_TEMPLATE.md');
  const ghDir = path.join(targetDir, '.github');
  const dest = path.join(ghDir, 'pull_request_template.md');

  if (!fs.existsSync(templateSrc)) {
    console.error('[error] Could not locate templates/PULL_REQUEST_TEMPLATE.md');
    process.exit(1);
  }

  fs.mkdirSync(ghDir, { recursive: true });
  fs.copyFileSync(templateSrc, dest);
  console.log(`==> [✓] Scaffolded GitHub Pull Request template at: ${dest}`);
}

function runSkills(skillArg) {
  const skillsDir = fs.existsSync(path.join(PKG_ROOT, 'skills'))
    ? path.join(PKG_ROOT, 'skills')
    : path.join(process.cwd(), '.kobean', 'skills');

  if (!fs.existsSync(skillsDir)) {
    console.error('[error] Could not locate skills directory.');
    process.exit(1);
  }

  const skillDirs = fs.readdirSync(skillsDir)
    .filter(d => d.startsWith('kb-') && fs.statSync(path.join(skillsDir, d)).isDirectory())
    .sort();

  if (skillArg) {
    const targetDir = skillDirs.find(d => d === skillArg || d === `kb-${skillArg}`);
    if (!targetDir) {
      console.error(`[error] Skill '${skillArg}' not found. Available skills:`);
      for (const d of skillDirs) console.log(`  • ${d}`);
      process.exit(1);
    }
    const skillMd = path.join(skillsDir, targetDir, 'SKILL.md');
    if (fs.existsSync(skillMd)) {
      console.log(fs.readFileSync(skillMd, 'utf-8'));
    }
    return;
  }

  console.log('\n============================================================');
  console.log(`  KOBEANSKILLS — ${skillDirs.length} PROGRESSIVE ENTRY SKILLS`);
  console.log('============================================================\n');

  for (const d of skillDirs) {
    const skillMd = path.join(skillsDir, d, 'SKILL.md');
    if (!fs.existsSync(skillMd)) continue;
    const text = fs.readFileSync(skillMd, 'utf-8');
    const descMatch = text.match(/description:\s*>?-?\s*([\s\S]*?)---/);
    const desc = descMatch ? descMatch[1].replace(/\s+/g, ' ').trim() : '';

    console.log(`\x1b[1m\x1b[33m• ${d.padEnd(14)}\x1b[0m ${desc.slice(0, 110)}...`);
    console.log(`  \x1b[90mInspect: bunx kobean-skills skill ${d.replace('kb-', '')}\x1b[0m\n`);
  }

  console.log('To view the full runbook for any skill:');
  console.log('  bunx kobean-skills skill <name>  (e.g., bunx kobean-skills skill git)\n');
}

function runRoles(roleArg) {
  const rolesDir = fs.existsSync(path.join(PKG_ROOT, 'roles'))
    ? path.join(PKG_ROOT, 'roles')
    : path.join(process.cwd(), '.kobean', 'roles');

  if (!fs.existsSync(rolesDir)) {
    console.error('[error] Could not locate roles directory.');
    process.exit(1);
  }

  const roleFiles = fs.readdirSync(rolesDir).filter(f => f.endsWith('.yaml')).sort();

  if (roleArg) {
    const targetFile = roleFiles.find(f => f === roleArg || f === `${roleArg}.yaml`);
    if (targetFile) {
      console.log(fs.readFileSync(path.join(rolesDir, targetFile), 'utf-8'));
      return;
    }

    // Check if it's a phase filter (matches exact or compound phase like plan-build / build-ship)
    const phaseQuery = roleArg.toLowerCase();
    const phaseRoles = [];
    for (const f of roleFiles) {
      const content = fs.readFileSync(path.join(rolesDir, f), 'utf-8');
      const phaseMatch = content.match(/^phase:\s*(\S+)/m);
      const rolePhase = phaseMatch ? phaseMatch[1].toLowerCase() : '';
      if (rolePhase && (rolePhase === phaseQuery || rolePhase.split('-').includes(phaseQuery))) {
        const titleMatch = content.match(/^title:\s*(.+)/m);
        const missionMatch = content.match(/^mission:\s*>?-?\s*([\s\S]*?)(?:reads:|forbidden:)/m);
        phaseRoles.push({
          name: path.basename(f, '.yaml'),
          title: titleMatch ? titleMatch[1].trim() : '',
          mission: missionMatch ? missionMatch[1].replace(/\s+/g, ' ').trim() : ''
        });
      }
    }

    if (phaseRoles.length > 0) {
      console.log(`\n==> Roles in Phase '${roleArg}' (${phaseRoles.length} roles):\n`);
      for (const r of phaseRoles) {
        console.log(`  • \x1b[36m${r.name.padEnd(16)}\x1b[0m \x1b[1m${r.title}\x1b[0m`);
        console.log(`    ${r.mission.slice(0, 100)}...\n`);
      }
      return;
    }

    console.error(`[error] Role or phase '${roleArg}' not found.`);
    console.log('Phases: discover, document, spec, plan, design, build, debug, verify, ship');
    process.exit(1);
  }

  console.log('\n============================================================');
  console.log(`  KOBEANSKILLS — ${roleFiles.length} SPECIALIST ROLE CONTRACTS`);
  console.log('============================================================\n');

  const phases = ['discover', 'document', 'spec', 'plan', 'plan-build', 'design', 'build', 'build-ship', 'debug', 'verify', 'ship'];
  const grouped = {};
  for (const p of phases) grouped[p] = [];

  for (const f of roleFiles) {
    const content = fs.readFileSync(path.join(rolesDir, f), 'utf-8');
    const phaseMatch = content.match(/^phase:\s*(\S+)/m);
    const titleMatch = content.match(/^title:\s*(.+)/m);
    const modelMatch = content.match(/^model_tier:\s*(\S+)/m);
    const phase = phaseMatch ? phaseMatch[1].trim() : 'other';
    const roleObj = {
      name: path.basename(f, '.yaml'),
      title: titleMatch ? titleMatch[1].trim() : '',
      modelTier: modelMatch ? modelMatch[1].trim() : 'pro'
    };
    if (!grouped[phase]) grouped[phase] = [];
    grouped[phase].push(roleObj);
  }

  for (const [phase, items] of Object.entries(grouped)) {
    if (items.length === 0) continue;
    console.log(`\x1b[1m\x1b[33m▶ ${phase.toUpperCase()} (${items.length})\x1b[0m`);
    for (const r of items) {
      const tierBadge = `[${r.modelTier}]`.padEnd(7);
      console.log(`  • \x1b[36m${r.name.padEnd(18)}\x1b[0m \x1b[90m${tierBadge}\x1b[0m ${r.title}`);
    }
    console.log('');
  }

  console.log('To view the full YAML contract for any role:');
  console.log('  bunx kobean-skills role <name>  (e.g., bunx kobean-skills role backend)');
  console.log('To export selected roles as native host subagents:');
  console.log('  bunx kobean-skills roles export --host all --roles reviewer,security\n');
}

function parseRoleContract(content) {
  const scalar = (key) => {
    const m = content.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'));
    return m ? m[1].trim().replace(/^["']|["']$/g, '') : '';
  };
  const block = (key) => {
    const m = content.match(new RegExp(`^${key}:\\s*>?-?\\s*\\n((?:  .+\\n?)+)`, 'm'));
    if (m) return m[1].replace(/\s+/g, ' ').trim();
    return scalar(key);
  };
  return {
    name: scalar('name'),
    title: scalar('title'),
    phase: scalar('phase'),
    subagentType: scalar('subagent_type') || 'self',
    modelTier: scalar('model_tier') || 'pro',
    workspaceMode: scalar('workspace_mode') || 'inherit',
    escalatesTo: scalar('escalates_to') || 'architect',
    maxRetries: Number(scalar('max_retries') || '2'),
    whenToUse: block('when_to_use'),
    mission: block('mission'),
    reads: parseYamlListSection(content, 'reads'),
    writes: parseYamlListSection(content, 'writes'),
    forbidden: parseYamlListSection(content, 'forbidden'),
    tools: parseYamlListSection(content, 'tools'),
    doctrine: parseYamlListSection(content, 'doctrine'),
    references: parseYamlListSection(content, 'references'),
    doneWhen: parseYamlListSection(content, 'done_when')
  };
}

function buildRolePromptBody(r) {
  const lines = [
    'Follow .kobean/doctrine-core.md and AGENTS.md invariants. Keep shared prefix immutable; apply role scope below.',
    '',
    `# ${r.title} (\`${r.name}\`)`,
    '',
    `Mission: ${r.mission}`,
    '',
    `- **Phase:** \`${r.phase}\` | **Mode:** \`${r.subagentType}\` | **Workspace:** \`${r.workspaceMode}\` | **Escalates To:** \`${r.escalatesTo}\` (max_retries: ${r.maxRetries})`,
    `- **Reads:** ${r.reads.map((x) => `\`${x}\``).join(', ') || 'none'}`,
    `- **Writes:** ${r.writes.length ? r.writes.map((x) => `\`${x}\``).join(', ') : 'NONE (strictly read-only)'}`,
    `- **Forbidden:** ${r.forbidden.map((x) => `\`${x}\``).join(', ') || 'none'}`,
    r.references.length ? `- **References:** ${r.references.map((x) => `\`references/${x}\``).join(', ')}` : null,
    '',
    '## Done When',
    ...r.doneWhen.map((d) => `- ${d}`),
    '',
    '## Required Output',
    'Return a fenced 8-field `# <kobean-handoff v="2">` YAML packet (`status`, `role`, `bead`, `input_hash`, `files_touched`, `verification`, `next_role`, `skipped_and_risk`).'
  ].filter((l) => l !== null);
  return lines.join('\n');
}

function runRolesExport(exportArgs) {
  let host = 'all';
  let targetDirArg = '.';
  let roleFilter = null;
  let budgetModeArg = null;
  let forceFrontier = false;
  const jsonOutput = exportArgs.includes('--json');

  for (let i = 0; i < exportArgs.length; i++) {
    const a = exportArgs[i];
    if (a === '--host' && exportArgs[i + 1]) {
      host = exportArgs[++i].toLowerCase();
    } else if (a === '--roles' && exportArgs[i + 1]) {
      roleFilter = exportArgs[++i].split(',').map((s) => s.trim()).filter(Boolean);
    } else if (a === '--dir' && exportArgs[i + 1]) {
      targetDirArg = exportArgs[++i];
    } else if (a === '--budget-mode' && exportArgs[i + 1]) {
      budgetModeArg = exportArgs[++i].toLowerCase();
    } else if (a === '--frontier') {
      forceFrontier = true;
    }
  }

  const validHosts = new Set(['all', 'claude', 'codex', 'gemini']);
  if (!validHosts.has(host)) {
    console.error(`[error] Invalid --host '${host}'. Use claude, codex, gemini, or all.`);
    process.exit(2);
  }

  const rolesDir = fs.existsSync(path.join(PKG_ROOT, 'roles'))
    ? path.join(PKG_ROOT, 'roles')
    : path.join(process.cwd(), '.kobean', 'roles');
  if (!fs.existsSync(rolesDir)) {
    console.error('[error] Could not locate roles directory.');
    process.exit(1);
  }

  const allRoleFiles = fs.readdirSync(rolesDir).filter((f) => f.endsWith('.yaml')).sort();
  const available = new Set(allRoleFiles.map((f) => f.replace(/\.yaml$/, '')));
  const selected = roleFilter ? roleFilter : Array.from(available);

  for (const name of selected) {
    if (!available.has(name)) {
      console.error(`[error] Unknown role '${name}'. Run 'kobean roles' to list valid names.`);
      process.exit(2);
    }
  }

  const targetDir = path.resolve(process.cwd(), targetDirArg);
  const project = parseProjectYaml(path.join(targetDir, '.kobean', 'project.yaml'));
  const budgetMode = budgetModeArg || (project.budget && project.budget.mode) || 'normal';
  const hosts = host === 'all' ? ['claude', 'codex', 'gemini'] : [host];
  const FRONTIER_ARCH_ROLES = new Set(['architect', 'threat-modeler', 'security', 'reviewer', 'debugger']);
  const resolveModelAndEffort = (r) => {
    const isFrontier = FRONTIER_ARCH_ROLES.has(r.name);
    const conserve = budgetMode === 'conserve' || budgetMode === 'survival';
    if (r.name === 'explorer' || r.modelTier === 'flash_lite') {
      return { claudeModel: 'haiku', effort: 'low' };
    }
    if (r.modelTier === 'flash') {
      return { claudeModel: conserve ? 'haiku' : 'sonnet', effort: 'low' };
    }
    if (isFrontier) {
      if (conserve && !forceFrontier) return { claudeModel: 'sonnet', effort: 'high' };
      return { claudeModel: 'opus', effort: 'high' };
    }
    return { claudeModel: 'sonnet', effort: 'medium' };
  };
  const written = [];

  for (const name of selected) {
    const raw = fs.readFileSync(path.join(rolesDir, `${name}.yaml`), 'utf-8');
    const r = parseRoleContract(raw);
    const agentId = `kb-${r.name}`;
    const desc = (r.whenToUse || r.mission).replace(/"/g, '\\"');
    const body = buildRolePromptBody(r);
    const isReadOnly = r.subagentType === 'research';
    const hasShell = r.tools.includes('run_command');
    const { claudeModel, effort } = resolveModelAndEffort(r);

    if (hosts.includes('claude')) {
      const outPath = path.join(targetDir, '.claude', 'agents', `${agentId}.md`);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      const claudeTools = isReadOnly
        ? (hasShell ? 'tools: [Read, Grep, Glob, Bash]' : 'tools: [Read, Grep, Glob]')
        : 'tools: [Read, Write, Edit, Grep, Glob, Bash]';
      const claudeDisallowed = isReadOnly
        ? (hasShell ? 'disallowedTools: [Write, Edit]' : 'disallowedTools: [Write, Edit, Bash]')
        : null;
      const fm = [
        '---',
        `name: ${agentId}`,
        `description: "${desc}"`,
        `model: ${claudeModel}`,
        `effort: ${effort}`,
        isReadOnly ? 'permissionMode: plan' : null,
        claudeTools,
        claudeDisallowed,
        r.workspaceMode === 'share' ? 'isolation: worktree' : null,
        '---',
        '',
        body,
        ''
      ].filter((l) => l !== null).join('\n');
      fs.writeFileSync(outPath, fm, 'utf-8');
      written.push(path.relative(targetDir, outPath));
    }

    if (hosts.includes('codex')) {
      const outPath = path.join(targetDir, '.codex', 'agents', `${agentId}.toml`);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      const tomlEsc = (s) => s.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      const tomlBody = body.replace(/"""/g, '\\"\\"\\"');
      const toml = [
        `name = "${tomlEsc(agentId)}"`,
        `description = "${tomlEsc(r.whenToUse || r.mission)}"`,
        `reasoning_effort = "${effort}"`,
        `developer_instructions = """`,
        tomlBody,
        `"""`,
        ''
      ].join('\n');
      fs.writeFileSync(outPath, toml, 'utf-8');
      written.push(path.relative(targetDir, outPath));
    }

    if (hosts.includes('gemini')) {
      const outPath = path.join(targetDir, '.gemini', 'agents', `${agentId}.md`);
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      const geminiTools = isReadOnly
        ? (hasShell ? '[read_file, run_command]' : '[read_file]')
        : '[read_file, write_file, edit_file, run_command]';
      const md = [
        '---',
        `name: ${agentId}`,
        `description: "${desc}"`,
        `tools: ${geminiTools}`,
        '---',
        '',
        body,
        ''
      ].join('\n');
      fs.writeFileSync(outPath, md, 'utf-8');
      written.push(path.relative(targetDir, outPath));
    }
  }

  if (jsonOutput) {
    console.log(JSON.stringify({ status: 'ok', hosts, budgetMode, roles: selected, filesWritten: written.length, files: written }, null, 2));
    return;
  }

  console.log(`[ok] Exported ${selected.length} role(s) across [${hosts.join(', ')}] (budgetMode=${budgetMode}, ${written.length} files written).`);
  console.log('     Note: Native host agents add passive tokens per exported role; export only the roles you invoke frequently.');
}

function runPlaybooks(query) {
  const guidePath = path.join(PKG_ROOT, 'GUIDE.md');
  if (!fs.existsSync(guidePath)) {
    console.log('==> Guide not found.');
    return;
  }
  const guideText = fs.readFileSync(guidePath, 'utf-8');

  if (query) {
    const q = query.toLowerCase().trim();
    const playbookRegex = /### Playbook \d+: ([\s\S]*?)(?=---\n\n### Playbook|---\n\n## 3|$)/g;
    let match;
    let found = false;
    while ((match = playbookRegex.exec(guideText)) !== null) {
      if (match[0].toLowerCase().includes(q)) {
        console.log(`\n### Playbook ${match[1].trim()}\n`);
        found = true;
      }
    }
    if (!found) {
      console.log(`[info] No playbook matched '${query}'. Run 'kobean playbooks' to list all.`);
    }
    return;
  }

  console.log('\n============================================================');
  console.log('  KOBEANSKILLS — 12 CORE ENGINEERING PLAYBOOKS');
  console.log('============================================================\n');

  const titles = [
    { num: 1, name: 'Greenfield (From Zero) Scaffolding', trigger: '"Bootstrap a new production-ready SaaS application"' },
    { num: 2, name: 'End-to-End Feature Engineering', trigger: '"Build a webhook retry queue with backoff"' },
    { num: 3, name: 'High-Craft UI/UX (Impeccable & Bold)', trigger: '"Redesign dashboard" / "Build bold landing page"' },
    { num: 4, name: 'Systematic Root-Cause Debugging', trigger: '"Fix the failing auth middleware test"' },
    { num: 5, name: 'Pre-PR Review & Security Gate', trigger: '"Review current diff and check security"' },
    { num: 6, name: 'Technical Debt & Simplification', trigger: '"Simplify auth service with ponytail economy"' },
    { num: 7, name: 'Codebase Cartography & Onboarding', trigger: '"Onboard this repo and generate CONTEXT.md"' },
    { num: 8, name: 'Universal Cross-Agent MCP Manager', trigger: 'bunx kobean-skills mcp add <connector>' },
    { num: 9, name: 'Git Branching, Rebase & PR Workflows', trigger: '"Create branch, rebase on main, and open PR"' },
    { num: 10, name: 'Codebase Atlas, Business Workflows & Diagrams', trigger: '"Use kb-atlas to document all business logic and draw interactive workflow diagrams"' },
    { num: 11, name: 'Enterprise Cache, Token & $450/$900 Budget Governance', trigger: 'kobean harness sync && kobean budget --cache-lint' },
    { num: 12, name: 'Federated Cross-Repo Self-Learning & Graduation', trigger: 'kobean evolve propose && kobean evolve graduate' }
  ];

  for (const t of titles) {
    console.log(`  \x1b[1m\x1b[33mPlaybook ${t.num}:\x1b[0m \x1b[36m${t.name}\x1b[0m`);
    console.log(`    \x1b[90mExample: ${t.trigger}\x1b[0m\n`);
  }

  console.log('To view details of any playbook:');
  console.log('  bunx kobean-skills playbook <number-or-name>  (e.g., bunx kobean-skills playbook git)\n');
}

// Atlas Deterministic Verification, Drift & PR Materiality Helpers
function walkAtlasFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkAtlasFiles(full, out);
    } else if (/\.(md|html|json|svg)$/i.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function getLineCount(filePath, cache) {
  if (cache.has(filePath)) return cache.get(filePath);
  const text = fs.readFileSync(filePath, 'utf-8');
  const count = text.length === 0 ? 0 : text.split(/\r?\n/).length;
  cache.set(filePath, count);
  return count;
}

function extractCitationsFromText(content, docRel) {
  const cites = [];
  // Matches: [path/to/file.ext:10-45], [path/to/Dockerfile:10], or [path/to/file.ext#L10-L45]
  const mdRe = /\[((?:[A-Za-z0-9._@\-/]+\/[A-Za-z0-9._@\-]+|[A-Za-z0-9._@\-]+\.[A-Za-z0-9]+))(?::(\d+)(?:-(\d+))?|#L(\d+)(?:-L?(\d+))?)\]/g;
  let m;
  while ((m = mdRe.exec(content)) !== null) {
    const start = m[2] || m[4] ? Number(m[2] || m[4]) : null;
    const end = m[3] || m[5] ? Number(m[3] || m[5]) : start;
    cites.push({ doc: docRel, path: m[1], line: start, endLine: end });
  }
  return cites;
}

function collectSourcesFromManifest(obj, docRel, cites) {
  if (!obj || typeof obj !== 'object') return;
  if (Array.isArray(obj)) {
    for (const item of obj) collectSourcesFromManifest(item, docRel, cites);
    return;
  }
  if (Array.isArray(obj.sources)) {
    for (const s of obj.sources) {
      if (s && typeof s.path === 'string' && s.path.trim()) {
        const line = typeof s.line === 'number' ? s.line : null;
        const endLine = typeof s.end_line === 'number' ? s.end_line : (typeof s.endLine === 'number' ? s.endLine : line);
        cites.push({ doc: docRel, path: s.path.trim(), line, endLine });
      }
    }
  }
  for (const val of Object.values(obj)) {
    if (val && typeof val === 'object') collectSourcesFromManifest(val, docRel, cites);
  }
}

function lintSvgGeometry(content, docRel, isEditorial) {
  const errs = [];
  const svgRegex = /<svg\b([^>]*)>([\s\S]*?)<\/svg>/gi;
  let m;
  while ((m = svgRegex.exec(content)) !== null) {
    const attrs = m[1] || '';
    const inner = m[2] || '';
    // Skip tiny UI icons (<= 32px) inside HTML navbars/buttons
    const wMatch = attrs.match(/\bwidth\s*=\s*["']?(\d+(?:\.\d+)?)/i);
    const hMatch = attrs.match(/\bheight\s*=\s*["']?(\d+(?:\.\d+)?)/i);
    if (wMatch && hMatch && Number(wMatch[1]) <= 32 && Number(hMatch[1]) <= 32) {
      continue;
    }

    const vbMatch = attrs.match(/\bviewBox\s*=\s*["']([^"']+)["']/i);
    if (!vbMatch) {
      errs.push({ doc: docRel, code: 'ATLAS-SVG-001', message: '<svg> diagram missing viewBox attribute' });
      continue;
    }

    const vbParts = vbMatch[1].trim().split(/[\s,]+/).map(Number);
    if (vbParts.length !== 4 || vbParts.some((n) => Number.isNaN(n))) {
      errs.push({ doc: docRel, code: 'ATLAS-SVG-001', message: `Invalid <svg viewBox="${vbMatch[1]}">` });
      continue;
    }
    const [minX, minY, vbW, vbH] = vbParts;
    const maxX = minX + vbW;
    const maxY = minY + vbH;

    if (isEditorial && (/<feDropShadow\b/i.test(inner) || /drop-shadow\s*\(/i.test(inner) || /drop-shadow\s*\(/i.test(attrs))) {
      errs.push({ doc: docRel, code: 'ATLAS-SVG-003', message: 'Editorial SVG bans drop-shadow / <feDropShadow> filters' });
    }

    // Check rect clipping against viewBox
    const rectRegex = /<rect\b([^>]*)\/?>/gi;
    let rm;
    while ((rm = rectRegex.exec(inner)) !== null) {
      const ra = rm[1];
      const getNum = (k) => {
        const km = ra.match(new RegExp(`\\b${k}\\s*=\\s*["'](-?\\d+(?:\\.\\d+)?)["']`, 'i'));
        return km ? Number(km[1]) : null;
      };
      const rx = getNum('x') ?? 0;
      const ry = getNum('y') ?? 0;
      const rw = getNum('width');
      const rh = getNum('height');
      if (rw !== null && rh !== null) {
        if (rx < minX || ry < minY || rx + rw > maxX || ry + rh > maxY) {
          errs.push({
            doc: docRel,
            code: 'ATLAS-SVG-002',
            message: `<rect x="${rx}" y="${ry}" width="${rw}" height="${rh}"> clips outside viewBox (${minX} ${minY} ${vbW} ${vbH})`
          });
        }
      }
    }

    // Check <text> clipping and pairwise label collisions
    const textBoxes = [];
    const textRegex = /<text\b([^>]*)>([\s\S]*?)<\/text>/gi;
    let tm;
    while ((tm = textRegex.exec(inner)) !== null) {
      const ta = tm[1];
      const label = tm[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      if (!label) continue;
      const xm = ta.match(/\bx\s*=\s*["'](-?\d+(?:\.\d+)?)["']/i);
      const ym = ta.match(/\by\s*=\s*["'](-?\d+(?:\.\d+)?)["']/i);
      if (!xm || !ym) continue;
      const tx = Number(xm[1]);
      const ty = Number(ym[1]);
      const fsm = ta.match(/\bfont-size\s*=\s*["']?(\d+(?:\.\d+)?)/i);
      const fontSize = fsm ? Number(fsm[1]) : 13;
      const approxW = Math.max(12, label.length * fontSize * 0.54);
      const anchorM = ta.match(/\btext-anchor\s*=\s*["'](middle|end|start)["']/i);
      const anchor = anchorM ? anchorM[1].toLowerCase() : 'start';
      const x1 = anchor === 'middle' ? tx - approxW / 2 : (anchor === 'end' ? tx - approxW : tx);
      const x2 = x1 + approxW;

      if (tx < minX || ty < minY || tx > maxX || ty > maxY) {
        errs.push({ doc: docRel, code: 'ATLAS-SVG-002', message: `<text "${label}"> at (${tx},${ty}) lies outside viewBox` });
      }
      textBoxes.push({ label, x1, x2, y: ty, fontSize });
    }

    for (let i = 0; i < textBoxes.length; i++) {
      for (let j = i + 1; j < textBoxes.length; j++) {
        const a = textBoxes[i];
        const b = textBoxes[j];
        const minLineGap = Math.min(a.fontSize, b.fontSize) * 0.85;
        if (Math.abs(a.y - b.y) < minLineGap && a.x1 < b.x2 && b.x1 < a.x2) {
          errs.push({
            doc: docRel,
            code: 'ATLAS-SVG-004',
            message: `Overlapping SVG <text> labels "${a.label}" and "${b.label}" near y=${a.y}`
          });
        }
      }
    }
  }
  return errs;
}

function runAtlasCheck(cliArgs) {
  const isStrict = cliArgs.includes('--strict');
  const isEditorialFlag = cliArgs.includes('--editorial');
  const isJson = cliArgs.includes('--json');
  const dirArg = cliArgs.find((a) => !a.startsWith('-')) || '.';
  const targetDir = path.resolve(process.cwd(), dirArg);
  const atlasDir = path.join(targetDir, 'docs', 'atlas');

  if (!fs.existsSync(atlasDir)) {
    const emptyRes = { status: 'missing', atlasDir, citationsChecked: 0, errors: [], staleDocs: [] };
    if (isJson) {
      console.log(JSON.stringify(emptyRes, null, 2));
    } else {
      console.log(`[info] No docs/atlas/ directory found in ${targetDir}. Run kb-atlas to generate one.`);
    }
    return;
  }

  const files = walkAtlasFiles(atlasDir);
  const citations = [];
  const errors = [];
  let pinnedSha = null;
  let manifestEditorial = false;

  // Pre-detect editorial style from atlas.json if present
  const rootAtlasJson = path.join(atlasDir, 'atlas.json');
  if (fs.existsSync(rootAtlasJson)) {
    try {
      const rootParsed = JSON.parse(fs.readFileSync(rootAtlasJson, 'utf-8'));
      if (rootParsed && rootParsed.style === 'editorial-svg') manifestEditorial = true;
    } catch {}
  }

  for (const f of files) {
    const docRel = path.relative(targetDir, f);
    const content = fs.readFileSync(f, 'utf-8');
    if (f.endsWith('.json')) {
      try {
        const parsed = JSON.parse(content);
        if (path.basename(f) === 'atlas.json') {
          pinnedSha = parsed.headSha || (parsed.repository && parsed.repository.headSha) || null;
          if (parsed.style === 'editorial-svg') manifestEditorial = true;
        }
        collectSourcesFromManifest(parsed, docRel, citations);
      } catch (err) {
        errors.push({ doc: docRel, code: 'invalid_json', message: `Malformed JSON: ${err.message}` });
      }
    } else if (f.endsWith('.html')) {
      let fileEditorial = isEditorialFlag || manifestEditorial;
      const m = content.match(/<script[^>]*id=["']atlas-manifest["'][^>]*>([\s\S]*?)<\/script>/i);
      if (m) {
        try {
          const parsed = JSON.parse(m[1].trim());
          if (!pinnedSha && parsed.repository && parsed.repository.headSha && !/^0+$/.test(parsed.repository.headSha)) {
            pinnedSha = parsed.repository.headSha;
          }
          if (parsed.style === 'editorial-svg') fileEditorial = true;
          collectSourcesFromManifest(parsed, docRel, citations);
        } catch (err) {
          errors.push({ doc: docRel, code: 'invalid_manifest', message: `Malformed atlas-manifest JSON: ${err.message}` });
        }
      }
      errors.push(...lintSvgGeometry(content, docRel, fileEditorial));
    } else if (f.endsWith('.svg')) {
      errors.push(...lintSvgGeometry(content, docRel, isEditorialFlag || manifestEditorial));
    } else if (f.endsWith('.md')) {
      citations.push(...extractCitationsFromText(content, docRel));
    }
  }

  const lineCache = new Map();
  const realRoot = fs.realpathSync(targetDir);
  const citedByFile = new Map();

  for (const c of citations) {
    const normalized = c.path.replace(/^\.\//, '');
    const candidate = path.resolve(realRoot, normalized);
    if (candidate !== realRoot && !candidate.startsWith(realRoot + path.sep)) {
      errors.push({ doc: c.doc, code: 'path_escape', path: c.path, message: `Path escapes repository root: ${c.path}` });
      continue;
    }
    if (!fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) {
      errors.push({ doc: c.doc, code: 'missing_file', path: c.path, message: `Cited file does not exist: ${c.path}` });
      continue;
    }
    const realCandidate = fs.realpathSync(candidate);
    if (realCandidate !== realRoot && !realCandidate.startsWith(realRoot + path.sep)) {
      errors.push({ doc: c.doc, code: 'path_escape', path: c.path, message: `Symlink target escapes repository root: ${c.path}` });
      continue;
    }
    if (!citedByFile.has(normalized)) citedByFile.set(normalized, new Set());
    citedByFile.get(normalized).add(c.doc);

    if (c.line !== null) {
      const totalLines = getLineCount(candidate, lineCache);
      const endLine = c.endLine !== null ? c.endLine : c.line;
      if (c.line < 1 || endLine < c.line || endLine > totalLines) {
        errors.push({
          doc: c.doc,
          code: 'line_out_of_bounds',
          path: c.path,
          line: c.line,
          endLine,
          totalLines,
          message: `Line range ${c.line}-${endLine} out of bounds for ${c.path} (${totalLines} lines)`
        });
      }
    }
  }

  // Freshness / git drift detection
  const staleDocsSet = new Set();
  const changedSincePin = [];
  if (pinnedSha && /^[0-9a-f]{7,40}$/i.test(pinnedSha) && !/^0+$/.test(pinnedSha)) {
    const diffRes = spawnSync('git', ['-C', targetDir, 'diff', '--name-only', `${pinnedSha}..HEAD`], { encoding: 'utf-8' });
    if (diffRes.status === 0 && diffRes.stdout) {
      for (const rel of diffRes.stdout.split(/\r?\n/).map((s) => s.trim()).filter(Boolean)) {
        changedSincePin.push(rel);
        if (citedByFile.has(rel)) {
          for (const d of citedByFile.get(rel)) staleDocsSet.add(d);
        }
      }
    }
    const statusRes = spawnSync('git', ['-C', targetDir, 'status', '--porcelain'], { encoding: 'utf-8' });
    if (statusRes.status === 0 && statusRes.stdout) {
      for (const line of statusRes.stdout.split(/\r?\n/).filter(Boolean)) {
        const rel = line.slice(3).trim();
        if (citedByFile.has(rel)) {
          if (!changedSincePin.includes(rel)) changedSincePin.push(rel);
          for (const d of citedByFile.get(rel)) staleDocsSet.add(d);
        }
      }
    }
  }

  const staleDocs = Array.from(staleDocsSet).sort();
  const status = errors.length > 0 ? 'failed' : staleDocs.length > 0 ? 'stale' : 'fresh';
  const result = { status, pinnedSha, filesScanned: files.length, citationsChecked: citations.length, errors, staleDocs, changedSincePin };

  if (isJson) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(`==> KobeanSkills Atlas Check (${targetDir})`);
    console.log(`  Files scanned:     ${files.length}`);
    console.log(`  Citations checked: ${citations.length}`);
    console.log(`  Pinned HEAD SHA:   ${pinnedSha || 'none'}`);
    if (errors.length > 0) {
      console.log(`\n  [✗] ${errors.length} citation/manifest error(s):`);
      for (const e of errors) console.log(`      - ${e.doc}: ${e.message}`);
    } else {
      console.log(`  [✓] 0 broken file or line-range citations`);
    }
    if (staleDocs.length > 0) {
      console.log(`\n  [!] ${staleDocs.length} stale atlas doc(s) impacted since ${pinnedSha.slice(0, 8)}:`);
      for (const d of staleDocs) console.log(`      - ${d}`);
    } else {
      console.log(`  [✓] Freshness: up to date`);
    }
  }

  if (errors.length > 0 || (isStrict && staleDocs.length > 0)) {
    process.exit(1);
  }
}

function runAtlasStatus(cliArgs) {
  const dirArg = cliArgs.find((a) => !a.startsWith('-')) || '.';
  const targetDir = path.resolve(process.cwd(), dirArg);
  const atlasDir = path.join(targetDir, 'docs', 'atlas');
  const graphJson = path.join(targetDir, 'graphify-out', 'graph.json');
  const atlasJsonPath = path.join(atlasDir, 'atlas.json');

  console.log(`==> KobeanSkills Atlas Status (${targetDir})\n`);
  console.log(`  Graphify AST index: ${fs.existsSync(graphJson) ? '[✓] graphify-out/graph.json present' : '[ ] Not generated (run: graphify)'}`);
  if (!fs.existsSync(atlasDir)) {
    console.log(`  Atlas directory:    [ ] docs/atlas/ not created yet (trigger kb-atlas)`);
    return;
  }

  const files = walkAtlasFiles(atlasDir);
  const mdCount = files.filter((f) => f.endsWith('.md')).length;
  const htmlCount = files.filter((f) => f.endsWith('.html')).length;
  let headSha = 'unpinned';
  if (fs.existsSync(atlasJsonPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(atlasJsonPath, 'utf-8'));
      headSha = parsed.headSha || (parsed.repository && parsed.repository.headSha) || 'unpinned';
    } catch {}
  }
  const curHead = spawnSync('git', ['-C', targetDir, 'rev-parse', 'HEAD'], { encoding: 'utf-8' });
  const currentSha = curHead.status === 0 ? curHead.stdout.trim() : 'unknown';

  console.log(`  Atlas directory:    [✓] docs/atlas/ (${mdCount} Markdown, ${htmlCount} HTML explainers)`);
  console.log(`  Pinned SHA:         ${headSha}`);
  console.log(`  Current HEAD SHA:   ${currentSha}`);
}

function runAtlasPrCheck(cliArgs) {
  const isJson = cliArgs.includes('--json');
  let baseRef = null;
  let dirArg = '.';
  for (let i = 0; i < cliArgs.length; i++) {
    if (cliArgs[i] === '--base' && cliArgs[i + 1]) {
      baseRef = cliArgs[++i];
    } else if (!cliArgs[i].startsWith('-')) {
      dirArg = cliArgs[i];
    }
  }
  const targetDir = path.resolve(process.cwd(), dirArg);

  const candidates = baseRef ? [baseRef] : ['origin/main', 'origin/master', 'main', 'master', 'HEAD~1'];
  let resolvedBase = null;
  let mergeBase = null;
  for (const ref of candidates) {
    const mb = spawnSync('git', ['-C', targetDir, 'merge-base', ref, 'HEAD'], { encoding: 'utf-8' });
    if (mb.status === 0 && mb.stdout.trim()) {
      resolvedBase = ref;
      mergeBase = mb.stdout.trim();
      break;
    }
  }

  if (!mergeBase) {
    const out = { material: false, base: baseRef, reasons: ['Could not resolve git merge-base'], changedFiles: [] };
    console.log(isJson ? JSON.stringify(out, null, 2) : '[info] Could not resolve git merge-base for PR materiality check.');
    return;
  }

  const numstat = spawnSync('git', ['-C', targetDir, 'diff', '--numstat', `${mergeBase}...HEAD`], { encoding: 'utf-8' });
  const rows = (numstat.stdout || '').split(/\r?\n/).filter(Boolean);
  const prodFiles = [];
  let prodLines = 0;
  const reasons = new Set();
  const topModules = new Set();

  const nonMaterialRe = /(^docs\/|\.md$|^tests?\/|\.test\.|\.spec\.|lock\.json$|yarn\.lock$|pnpm-lock\.yaml$|\.eslintrc|\.prettierrc)/i;
  const schemaRe = /(migrations\/|schema\.prisma|\.sql$|drizzle|alembic)/i;
  const contractRe = /(contracts\/|openapi|swagger|\.graphql$|\.proto$)/i;
  const workflowRe = /(queue|worker|workflow|state[-_]?machine|cron|webhook|scheduler|retry)/i;

  for (const row of rows) {
    const parts = row.split('\t');
    if (parts.length < 3) continue;
    const added = parts[0] === '-' ? 0 : Number(parts[0]) || 0;
    const deleted = parts[1] === '-' ? 0 : Number(parts[1]) || 0;
    const file = parts[2];

    if (schemaRe.test(file)) reasons.add('database-schema-or-migration');
    if (contractRe.test(file)) reasons.add('api-or-event-contract');
    if (nonMaterialRe.test(file)) continue;

    prodFiles.push(file);
    prodLines += added + deleted;
    if (workflowRe.test(file)) reasons.add('async-workflow-or-state-transition');
    const segs = file.split('/');
    topModules.add(segs.length > 1 ? segs.slice(0, 2).join('/') : segs[0]);
  }

  if (topModules.size >= 3 && prodLines >= 40) {
    reasons.add(`cross-module-topology (${topModules.size} modules, ${prodLines} lines)`);
  }

  const material = reasons.size > 0;
  const payload = {
    material,
    base: resolvedBase,
    mergeBase,
    productionFilesChanged: prodFiles.length,
    productionLinesChanged: prodLines,
    reasons: Array.from(reasons),
    changedFiles: prodFiles
  };

  if (isJson) {
    console.log(JSON.stringify(payload, null, 2));
  } else {
    console.log(`==> KobeanSkills PR Materiality Check (${resolvedBase} -> HEAD)`);
    console.log(`  Material for PR diagram: ${material ? 'YES (offer kb-atlas pr-delta)' : 'NO (stay silent)'}`);
    console.log(`  Production delta:        ${prodFiles.length} file(s), ${prodLines} line(s)`);
    if (reasons.size > 0) console.log(`  Triggers:                ${Array.from(reasons).join(', ')}`);
  }
}

// === Org v2 Utilities: Globs, Project/Memory YAML, Status, Role Verify, UI Check, Memory ===

function globToRegExp(glob) {
  const norm = glob.replace(/\\/g, '/').replace(/^\.\//, '');
  let re = '^';
  for (let i = 0; i < norm.length; i++) {
    const c = norm[i];
    if (c === '*') {
      if (norm[i + 1] === '*') {
        if (norm[i + 2] === '/') {
          re += '(?:.*/)?';
          i += 2;
        } else {
          re += '.*';
          i += 1;
        }
      } else {
        re += '[^/]*';
      }
    } else if (c === '?') {
      re += '[^/]';
    } else if ('.+^${}()|[]\\'.includes(c)) {
      re += '\\' + c;
    } else {
      re += c;
    }
  }
  re += '$';
  return new RegExp(re);
}

function parseYamlListSection(text, key) {
  const inline = text.match(new RegExp(`^${key}:\\s*\\[([^\\]]*)\\]`, 'm'));
  if (inline) {
    return inline[1].split(',').map((s) => s.trim().replace(/^["']|["']$/g, '')).filter(Boolean);
  }
  const block = text.match(new RegExp(`^${key}:\\n((?:  - .*\\n?)+)`, 'm'));
  if (!block) return [];
  return block[1]
    .trim()
    .split('\n')
    .map((line) => line.replace(/^\s*-\s*/, '').trim().replace(/^["']|["']$/g, ''))
    .filter(Boolean);
}

function parseProjectYaml(filePath) {
  const result = {
    name: '',
    archetype: 'unknown',
    persona: 'auto',
    concise: 'standard',
    languages: [],
    frameworks: [],
    packageManager: '',
    commands: { test: '', lint: '', typecheck: '', dev: '' },
    ui: { design_spec: 'DESIGN.md', product_spec: 'PRODUCT.md', component_style: 'none', dev_url: 'http://localhost:3000' },
    budget: { mode: 'normal', soft_limit_usd: 450, hard_limit_usd: 900, zdr: false },
    componentStyle: 'none',
    freeze: [],
    glossary: {},
    roleOverrides: {}
  };
  if (!fs.existsSync(filePath)) return result;
  const text = fs.readFileSync(filePath, 'utf-8');
  const unq = (s) => s.trim().replace(/^["']|["']$/g, '').replace(/\\"/g, '"').replace(/\\\\/g, '\\');

  const nm = text.match(/^\s*name:\s*"?([^"\n]+)"?/m);
  if (nm) result.name = nm[1].trim();
  const am = text.match(/^\s*archetype:\s*"?([^"\n]+)"?/m);
  if (am) result.archetype = am[1].trim();
  const pm = text.match(/^\s*persona:\s*"?([^"\n]+)"?/m);
  if (pm) result.persona = pm[1].trim();
  const cm = text.match(/^\s*concise:\s*"?([^"\n]+)"?/m);
  if (cm) result.concise = cm[1].trim();

  result.languages = parseYamlListSection(text.replace(/^\s*languages:/m, 'languages:'), 'languages');
  result.frameworks = parseYamlListSection(text.replace(/^\s*frameworks:/m, 'frameworks:'), 'frameworks');
  const pkgM = text.match(/^\s*package_manager:\s*"?([^"\n]*)"?/m);
  if (pkgM) result.packageManager = pkgM[1].trim();
  for (const cmdKey of ['test', 'lint', 'typecheck', 'dev']) {
    const m = text.match(new RegExp(`^\\s{4}${cmdKey}:\\s*"?([^"\\n]*)"?`, 'm'));
    if (m) result.commands[cmdKey] = m[1].trim();
  }
  for (const uiKey of ['design_spec', 'product_spec', 'component_style', 'dev_url']) {
    const m = text.match(new RegExp(`^\\s{2}${uiKey}:\\s*"?([^"\\n]*)"?`, 'm'));
    if (m) result.ui[uiKey] = m[1].trim();
  }
  result.componentStyle = result.ui.component_style || 'none';
  result.freeze = parseYamlListSection(text, 'freeze');

  const lines = text.split('\n');
  let section = null;
  let currentRole = null;
  let currentField = null;
  for (const raw of lines) {
    if (/^\s*#/.test(raw) || raw.trim() === '') continue;
    if (/^[a-z_]+:/.test(raw)) {
      const topKey = raw.split(':')[0].trim();
      section = topKey;
      currentRole = null;
      currentField = null;
      continue;
    }

    if (section === 'budget') {
      const bm = raw.match(/^  (mode|soft_limit_usd|hard_limit_usd|zdr):\s*(.+)$/);
      if (bm) {
        const k = bm[1];
        const v = unq(bm[2]);
        if (k === 'mode') result.budget.mode = v || 'normal';
        else if (k === 'soft_limit_usd' || k === 'hard_limit_usd') result.budget[k] = Number(v) || (k === 'soft_limit_usd' ? 450 : 900);
        else if (k === 'zdr') result.budget.zdr = v === 'true';
      }
      continue;
    }

    if (section === 'glossary') {
      const gm = raw.match(/^  (?:"((?:\\.|[^"])+)"|'([^']+)'|([^:]+)):\s*(.+)$/);
      if (gm) {
        const term = (gm[1] || gm[2] || gm[3] || '').replace(/\\"/g, '"').trim();
        const def = unq(gm[4]);
        if (term) result.glossary[term] = def;
      }
      continue;
    }

    if (section === 'role_overrides') {
      const roleMatch = raw.match(/^  ([a-z0-9-]+):\s*$/);
      if (roleMatch) {
        currentRole = roleMatch[1];
        currentField = null;
        result.roleOverrides[currentRole] = { writes_add: [], forbidden_add: [] };
        continue;
      }
      const fieldInline = raw.match(/^    (writes_add|forbidden_add):\s*\[([^\]]*)\]/);
      if (fieldInline && currentRole) {
        const items = fieldInline[2].split(',').map((s) => unq(s)).filter(Boolean);
        result.roleOverrides[currentRole][fieldInline[1]].push(...items);
        currentField = null;
        continue;
      }
      const fieldBlock = raw.match(/^    (writes_add|forbidden_add):\s*$/);
      if (fieldBlock && currentRole) {
        currentField = fieldBlock[1];
        continue;
      }
      const listItem = raw.match(/^      -\s+(.+)$/);
      if (listItem && currentRole && currentField) {
        result.roleOverrides[currentRole][currentField].push(unq(listItem[1]));
      }
    }
  }
  return result;
}

const VALID_MEMORY_SCOPES = new Set(['global', 'ui', 'api', 'db', 'auth', 'test', 'build', 'ci']);

function normalizeConfidence(val) {
  if (typeof val === 'number' && !Number.isNaN(val)) {
    return Math.min(1, Math.max(0.1, Number(val.toFixed(2))));
  }
  const s = String(val || '').trim().toLowerCase();
  if (s === 'high') return 0.85;
  if (s === 'medium') return 0.65;
  if (s === 'low') return 0.4;
  const parsed = Number(s);
  if (!Number.isNaN(parsed) && parsed > 0) {
    return Math.min(1, Math.max(0.1, Number(parsed.toFixed(2))));
  }
  return 0.85;
}

function parseMemoryYaml(filePath) {
  const mem = { schema_version: 2, max_entries: 30, compaction_policy: 'dedupe-decay-and-promote-to-constitution', entries: [] };
  if (!fs.existsSync(filePath)) return mem;
  const text = fs.readFileSync(filePath, 'utf-8');
  const maxM = text.match(/^max_entries:\s*(\d+)/m);
  if (maxM) mem.max_entries = Number(maxM[1]);
  const lines = text.split('\n');
  let cur = null;
  for (const raw of lines) {
    if (/^\s*#/.test(raw)) continue;
    const idM = raw.match(/^\s*-\s+id:\s*"?([^"\n]+)"?/);
    if (idM) {
      if (cur) mem.entries.push(cur);
      cur = { id: idM[1].trim(), scope: 'global', trigger: '', rule: '', source: 'manual', confidence: 0.85, hits: 1, created_at: new Date().toISOString().slice(0, 10) };
      continue;
    }
    if (!cur) continue;
    const kv = raw.match(/^\s+(scope|trigger|rule|source|confidence|hits|created_at):\s*(.+)$/);
    if (kv) {
      const val = kv[2].trim().replace(/^["']|["']$/g, '').replace(/\\"/g, '"');
      if (kv[1] === 'hits') cur.hits = Number(val) || 1;
      else if (kv[1] === 'confidence') cur.confidence = normalizeConfidence(val);
      else cur[kv[1]] = val;
    }
  }
  if (cur) mem.entries.push(cur);
  return mem;
}

function serializeMemoryYaml(mem) {
  const esc = (s) => String(s || '').replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\r?\n/g, ' ');
  const out = [
    `schema_version: ${mem.schema_version || 2}`,
    `max_entries: ${mem.max_entries || 30}`,
    `compaction_policy: "${esc(mem.compaction_policy || 'dedupe-decay-and-promote-to-constitution')}"`
  ];
  if (!mem.entries || mem.entries.length === 0) {
    out.push('entries: []', '');
    return out.join('\n');
  }
  out.push('entries:');
  for (const e of mem.entries) {
    out.push(
      `  - id: "${esc(e.id)}"`,
      `    scope: "${esc(e.scope)}"`,
      `    trigger: "${esc(e.trigger)}"`,
      `    rule: "${esc(e.rule)}"`,
      `    source: "${esc(e.source || 'manual')}"`,
      `    confidence: ${normalizeConfidence(e.confidence)}`,
      `    hits: ${Number(e.hits) || 1}`,
      `    created_at: "${esc(e.created_at || new Date().toISOString().slice(0, 10))}"`
    );
  }
  out.push('');
  return out.join('\n');
}

function runStatus(restArgs) {
  const asJson = restArgs.includes('--json');
  const dirArg = restArgs.find((a) => !a.startsWith('-')) || '.';
  const targetDir = path.resolve(process.cwd(), dirArg);
  const kobeanDir = path.join(targetDir, '.kobean');

  const project = parseProjectYaml(path.join(kobeanDir, 'project.yaml'));
  const memory = parseMemoryYaml(path.join(kobeanDir, 'memory.yaml'));
  const designSpecPresent = fs.existsSync(path.join(targetDir, 'DESIGN.md'));
  const productSpecPresent = fs.existsSync(path.join(targetDir, 'PRODUCT.md'));

  let beads = { readyCount: 0, nextId: null };
  if (fs.existsSync(path.join(targetDir, '.beads'))) {
    const bdRes = spawnSync('bd', ['ready', '--json'], { cwd: targetDir, encoding: 'utf-8' });
    if (bdRes.status === 0 && bdRes.stdout.trim()) {
      try {
        const parsed = JSON.parse(bdRes.stdout);
        const list = Array.isArray(parsed) ? parsed : (parsed.issues || []);
        beads = { readyCount: list.length, nextId: list[0] ? (list[0].id || null) : null };
      } catch {}
    }
  }

  const atlasDir = path.join(targetDir, 'docs', 'atlas');
  const atlas = { status: fs.existsSync(atlasDir) ? 'present' : 'missing', staleCount: 0 };

  const mcpSchemaHash = computeMcpSchemaHash(targetDir);
  const budgetCfg = project.budget || { mode: 'normal', soft_limit_usd: 450, hard_limit_usd: 900, zdr: false };

  let nextRecommendedAction = 'Describe a goal to kb-router or run `kobean init` if not yet initialized.';
  if (!fs.existsSync(kobeanDir)) {
    nextRecommendedAction = 'Run `kobean init` to initialize .kobean/ and auto-detect stack.';
  } else if (budgetCfg.mode === 'survival') {
    nextRecommendedAction = 'Survival mode active: keep Claude for warm-cache active diffs only; overflow new tasks to Codex (24h cache) or Gemini Flash.';
  } else if (beads.readyCount > 0) {
    nextRecommendedAction = `Run \`kb-build\` on ready Bead ${beads.nextId || ''} (${beads.readyCount} ready).`;
  } else if (!designSpecPresent && (project.archetype === 'fullstack-web' || project.archetype === 'mobile-app')) {
    nextRecommendedAction = 'Scaffold DESIGN.md via `kb-ui` or drop a brand preset before building UI.';
  } else {
    nextRecommendedAction = 'Start a feature with `kb-spec`, run `kobean harness sync`, or inspect `kobean mcp marketplace design`.';
  }

  const summary = {
    project: project.name || path.basename(targetDir),
    archetype: project.archetype,
    persona: project.persona,
    budget: budgetCfg,
    mcpSchemaHash,
    designSpecPresent,
    productSpecPresent,
    memory: { count: memory.entries.length, max: memory.max_entries },
    beads,
    atlas,
    nextRecommendedAction
  };

  if (asJson) {
    console.log(JSON.stringify(summary, null, 2));
    return;
  }

  console.log(`==> KobeanSkills Status (${summary.project})`);
  console.log(`  Archetype / Persona: ${summary.archetype} / ${summary.persona}`);
  console.log(`  Budget Mode / ZDR:   ${budgetCfg.mode} ($${budgetCfg.soft_limit_usd} soft / $${budgetCfg.hard_limit_usd} hard, zdr=${budgetCfg.zdr})`);
  console.log(`  MCP Schema Hash:     ${mcpSchemaHash === 'none' ? 'none' : mcpSchemaHash.slice(0, 19) + '...'}`);
  console.log(`  Design Specs:        DESIGN.md [${designSpecPresent ? '✓' : ' '}] | PRODUCT.md [${productSpecPresent ? '✓' : ' '}]`);
  console.log(`  Project Memory:      ${summary.memory.count}/${summary.memory.max} scoped rules (.kobean/memory.yaml)`);
  console.log(`  Beads Queue:         ${beads.readyCount} ready${beads.nextId ? ` (next: ${beads.nextId})` : ''}`);
  console.log(`  Atlas Docs:          ${atlas.status}`);
  console.log(`  Next Compass:        ${nextRecommendedAction}`);
}

function runRoleVerify(restArgs) {
  let roleName = null;
  let targetDirArg = '.';
  let baseRef = null;
  let asJson = false;

  for (let i = 0; i < restArgs.length; i++) {
    const a = restArgs[i];
    if (a === '--json') asJson = true;
    else if (a === '--base' && restArgs[i + 1]) baseRef = restArgs[++i];
    else if (!a.startsWith('-')) {
      if (!roleName) roleName = a;
      else targetDirArg = a;
    }
  }

  if (!roleName) {
    console.error('[error] Usage: kobean role verify <role-name> [dir] [--base <ref>] [--json]');
    process.exit(2);
  }

  const targetDir = path.resolve(process.cwd(), targetDirArg);
  const localRolePath = path.join(targetDir, '.kobean', 'roles', `${roleName}.yaml`);
  const pkgRolePath = path.join(PKG_ROOT, 'roles', `${roleName}.yaml`);
  const rolePath = fs.existsSync(localRolePath) ? localRolePath : (fs.existsSync(pkgRolePath) ? pkgRolePath : null);

  if (!rolePath) {
    console.error(`[error] Unknown role '${roleName}'.`);
    process.exit(2);
  }

  const roleText = fs.readFileSync(rolePath, 'utf-8');
  const subagentType = (roleText.match(/^subagent_type:\s*(\S+)/m) || [])[1] || 'self';
  const escalatesTo = (roleText.match(/^escalates_to:\s*(\S+)/m) || [])[1] || 'architect';
  const tools = parseYamlListSection(roleText, 'tools');
  const writes = parseYamlListSection(roleText, 'writes');
  const forbidden = parseYamlListSection(roleText, 'forbidden');

  const project = parseProjectYaml(path.join(targetDir, '.kobean', 'project.yaml'));
  const override = project.roleOverrides[roleName];
  if (override) {
    writes.push(...(override.writes_add || []));
    forbidden.push(...(override.forbidden_add || []));
  }

  const gitLines = (cmdArgs) => {
    const r = spawnSync('git', cmdArgs, { cwd: targetDir, encoding: 'utf-8' });
    if (r.status !== 0 || !r.stdout) return [];
    return r.stdout.split('\n').map((s) => s.trim()).filter(Boolean);
  };

  const touchedSet = new Set([
    ...gitLines(['diff', '--name-only']),
    ...gitLines(['diff', '--cached', '--name-only']),
    ...gitLines(['ls-files', '--others', '--exclude-standard'])
  ]);
  if (baseRef) {
    for (const f of gitLines(['diff', '--name-only', `${baseRef}...HEAD`])) {
      touchedSet.add(f);
    }
  }

  const touched = Array.from(touchedSet)
    .map((f) => f.replace(/\\/g, '/'))
    .filter((f) => !(tools.includes('bd') && f.startsWith('.beads/')))
    .sort();

  const freezeRegexes = (project.freeze || []).map((g) => ({ glob: g, re: globToRegExp(g) }));
  const writeRegexes = writes.map((g) => ({ glob: g, re: globToRegExp(g) }));
  const forbidRegexes = forbidden.map((g) => ({ glob: g, re: globToRegExp(g) }));

  const violations = [];
  for (const rawFile of touched) {
    const file = rawFile.replace(/^\.\//, '');
    if (file.split('/').includes('..')) {
      violations.push({ file, code: 'PATH_TRAVERSAL', reason: 'Path contains disallowed .. segment' });
      continue;
    }
    const matchedFreeze = freezeRegexes.find((x) => x.re.test(file));
    if (matchedFreeze) {
      violations.push({ file, code: 'FREEZE_VIOLATION', reason: `Matches frozen glob '${matchedFreeze.glob}' in .kobean/project.yaml` });
      continue;
    }
    if (subagentType === 'research') {
      violations.push({ file, code: 'RESEARCH_READONLY', reason: `Read-only research role '${roleName}' modified file` });
      continue;
    }
    const matchedForbid = forbidRegexes.find((x) => x.re.test(file));
    if (matchedForbid) {
      violations.push({ file, code: 'FORBIDDEN_VIOLATION', reason: `Matches forbidden glob '${matchedForbid.glob}'` });
      continue;
    }
    const matchedWrite = writeRegexes.find((x) => x.re.test(file));
    if (!matchedWrite) {
      violations.push({ file, code: 'OUTSIDE_WRITES', reason: `Outside allowed writes globs for '${roleName}'` });
    }
  }

  const result = {
    status: violations.length === 0 ? 'pass' : 'fail',
    role: roleName,
    subagentType,
    escalatesTo,
    filesChecked: touched.length,
    violations
  };

  if (asJson) {
    console.log(JSON.stringify(result, null, 2));
  } else if (violations.length === 0) {
    console.log(`[✓] role verify (${roleName}): ${touched.length} changed file(s) within boundaries.`);
  } else {
    console.error(`[✗] role verify (${roleName}): ${violations.length} boundary violation(s) (escalates_to: ${escalatesTo}):`);
    for (const v of violations) {
      console.error(`    - ${v.file}: ${v.reason}`);
    }
  }
  process.exit(violations.length === 0 ? 0 : 1);
}

function walkUiFiles(dir, out = []) {
  const ignoreDirs = new Set(['node_modules', '.git', 'dist', 'build', '.next', 'vendor', 'docs', 'specs', 'tests', '.kobean', 'coverage']);
  const exts = new Set(['.tsx', '.jsx', '.html', '.vue', '.svelte', '.css']);
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!ignoreDirs.has(entry.name)) walkUiFiles(full, out);
    } else if (exts.has(path.extname(entry.name)) && !/\.(test|spec)\.[jt]sx?$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

function runUiCheck(restArgs) {
  let targetDirArg = '.';
  let strict = false;
  let asJson = false;
  let liveUrl = null;

  for (let i = 0; i < restArgs.length; i++) {
    const a = restArgs[i];
    if (a === '--strict') strict = true;
    else if (a === '--json') asJson = true;
    else if (a === '--url' && restArgs[i + 1]) liveUrl = restArgs[++i];
    else if (!a.startsWith('-')) targetDirArg = a;
  }

  const targetDir = path.resolve(process.cwd(), targetDirArg);
  const designPath = path.join(targetDir, 'DESIGN.md');
  const allowlistedHex = new Set();
  if (fs.existsSync(designPath)) {
    const designText = fs.readFileSync(designPath, 'utf-8');
    const hexes = designText.match(/#[0-9a-fA-F]{3,8}\b/g) || [];
    for (const h of hexes) allowlistedHex.add(h.toLowerCase());
  }

  const files = walkUiFiles(targetDir);
  const errors = [];
  const warnings = [];
  const bannedCopy = [
    /Lorem ipsum/i,
    /Supercharge your workflow/i,
    /Unleash the power of AI/i,
    /Next-generation platform/i
  ];

  for (const file of files) {
    const rel = path.relative(targetDir, file).replace(/\\/g, '/');
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    const ext = path.extname(file);

    // 1. UI-A11Y-001 & UI-ASSET-001 (<img ...>)
    if (ext !== '.css') {
      const imgRegex = /<img\b([^>]*)>/gi;
      let m;
      while ((m = imgRegex.exec(content)) !== null) {
        const attrs = m[1];
        const lineNum = content.slice(0, m.index).split('\n').length;
        const lineText = lines[lineNum - 1] || '';
        if (lineText.includes('kobean-ignore')) continue;

        const hasAlt = /\balt\s*=/.test(attrs);
        const isDecorative = /aria-hidden\s*=\s*["'{]?true/.test(attrs) && /role\s*=\s*["']presentation["']/.test(attrs);
        if (!hasAlt && !isDecorative) {
          errors.push({ file: rel, line: lineNum, rule: 'UI-A11Y-001', message: '<img> element missing alt attribute' });
        }

        const srcM = attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/);
        if (srcM) {
          const srcVal = srcM[1];
          if (srcVal.startsWith('/') && !srcVal.startsWith('//')) {
            const pubPath = path.join(targetDir, 'public', srcVal.slice(1));
            const rootPath = path.join(targetDir, srcVal.slice(1));
            if (!fs.existsSync(pubPath) && !fs.existsSync(rootPath)) {
              errors.push({ file: rel, line: lineNum, rule: 'UI-ASSET-001', message: `Missing local static asset '${srcVal}'` });
            }
          } else if (srcVal.startsWith('./') || srcVal.startsWith('../')) {
            const relAsset = path.resolve(path.dirname(file), srcVal);
            if (!fs.existsSync(relAsset)) {
              errors.push({ file: rel, line: lineNum, rule: 'UI-ASSET-001', message: `Missing relative asset '${srcVal}'` });
            }
          }
        }
      }
    }

    // Line-by-line checks
    for (let idx = 0; idx < lines.length; idx++) {
      const line = lines[idx];
      const lineNum = idx + 1;
      if (line.includes('kobean-ignore')) continue;

      // UI-A11Y-002: outline-none / outline: none without focus-visible replacement
      if (/\boutline-none\b/.test(line) && !/focus-visible:(ring|outline)/.test(line)) {
        errors.push({ file: rel, line: lineNum, rule: 'UI-A11Y-002', message: 'outline-none used without focus-visible:ring or focus-visible:outline' });
      }
      if (/outline\s*:\s*(none|0)\b/i.test(line) && !content.includes(':focus-visible')) {
        errors.push({ file: rel, line: lineNum, rule: 'UI-A11Y-002', message: 'outline: none/0 used without :focus-visible styling' });
      }

      // UI-SLOP-001: banned placeholder copy
      for (const re of bannedCopy) {
        if (re.test(line)) {
          errors.push({ file: rel, line: lineNum, rule: 'UI-SLOP-001', message: `Banned placeholder/AI-slop copy matched (${re.source})` });
        }
      }

      // UI-SLOP-002: default AI neon indigo-purple gradient
      const hasHexGradient = /#6366f1/i.test(line) && /(#a855f7|#8b5cf6)/i.test(line);
      const hasTwGradient = /from-indigo-500/.test(line) && /to-purple-500/.test(line);
      if ((hasHexGradient && !allowlistedHex.has('#6366f1')) || hasTwGradient) {
        warnings.push({ file: rel, line: lineNum, rule: 'UI-SLOP-002', message: 'Generic neon indigo-to-purple AI gradient detected (not allowlisted in DESIGN.md)' });
      }

      // UI-MOTION-001: layout-thrashing CSS transitions
      if (ext === '.css' && /transition\s*:[^;]*\b(width|height|top|left|margin)\b/i.test(line)) {
        warnings.push({ file: rel, line: lineNum, rule: 'UI-MOTION-001', message: 'Avoid animating layout properties (width/height/top/left/margin); prefer transform/opacity' });
      }
    }
  }

  let liveNote = null;
  if (liveUrl) {
    const axe = spawnSync('axe', [liveUrl, '--exit'], { cwd: targetDir, encoding: 'utf-8' });
    if (axe.error && axe.error.code === 'ENOENT') {
      liveNote = 'Live WCAG browser gate skipped (@axe-core/cli not installed; use chrome-devtools-mcp)';
    } else if (axe.status !== 0) {
      errors.push({ file: liveUrl, line: 0, rule: 'UI-A11Y-LIVE', message: 'axe-core reported WCAG violations on live URL' });
    }
  }

  const failed = errors.length > 0 || (strict && warnings.length > 0);
  const report = {
    status: failed ? 'fail' : 'pass',
    filesScanned: files.length,
    strict,
    errors,
    warnings,
    liveNote
  };

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`==> KobeanSkills UI Check (${files.length} file(s) scanned)`);
    for (const e of errors) console.error(`  [ERROR] ${e.rule} ${e.file}:${e.line} — ${e.message}`);
    for (const w of warnings) console.warn(`  [WARN]  ${w.rule} ${w.file}:${w.line} — ${w.message}`);
    if (liveNote) console.log(`  [info]  ${liveNote}`);
    console.log(`  Result: ${failed ? 'FAIL' : 'PASS'} (${errors.length} error(s), ${warnings.length} warning(s))`);
  }
  process.exit(failed ? 1 : 0);
}

function containsHardcodedSecret(text) {
  const withoutEnvPlaceholders = String(text || '').replace(/\$\{[A-Za-z0-9_:-]+\}/g, '');
  return (
    /\bsk-(?:live|proj|ant|[A-Za-z0-9])[A-Za-z0-9_-]{18,}\b/.test(withoutEnvPlaceholders) ||
    /\bghp_[A-Za-z0-9]{28,}\b/.test(withoutEnvPlaceholders) ||
    /\bAKIA[0-9A-Z]{16}\b/.test(withoutEnvPlaceholders) ||
    /\b(?:postgres|postgresql|mysql|mongodb(?:\+srv)?|redis):\/\/[^/\s:@]+:[^@\s${]{4,}@/i.test(withoutEnvPlaceholders)
  );
}

function runMemory(restArgs) {
  const sub = restArgs[0] || 'list';
  const opts = restArgs.slice(1);
  let asJson = false;
  let dryRun = false;
  let localOnly = false;
  let scope = null;
  let trigger = null;
  let rule = null;
  let source = 'manual';
  let confidenceOpt = null;
  const positionals = [];

  for (let i = 0; i < opts.length; i++) {
    const a = opts[i];
    if (a === '--json') asJson = true;
    else if (a === '--dry-run') dryRun = true;
    else if (a === '--local-only') localOnly = true;
    else if (a === '--scope' && opts[i + 1]) scope = opts[++i];
    else if (a === '--trigger' && opts[i + 1]) trigger = opts[++i];
    else if (a === '--rule' && opts[i + 1]) rule = opts[++i];
    else if (a === '--source' && opts[i + 1]) source = opts[++i];
    else if (a === '--confidence' && opts[i + 1]) confidenceOpt = opts[++i];
    else if (a === '--dir' && opts[i + 1]) positionals.push(opts[++i]);
    else if (!a.startsWith('-')) positionals.push(a);
  }

  const dirPositional =
    sub === 'remove' || sub === 'rm' || sub === 'hit'
      ? positionals[1]
      : sub === 'mine'
        ? (positionals.length > 1 ? positionals[1] : '.')
        : positionals[0];
  const targetDir = path.resolve(process.cwd(), dirPositional || '.');
  const kobeanDir = path.join(targetDir, '.kobean');
  const memPath = path.join(kobeanDir, 'memory.yaml');
  const mem = parseMemoryYaml(memPath);
  const loadGlobalMatching = () => {
    if (localOnly) return [];
    const globalPath = path.join(getKobeanHome(), 'global-memory.yaml');
    if (!fs.existsSync(globalPath)) return [];
    const gmem = parseMemoryYaml(globalPath);
    const localKeys = new Set(mem.entries.map((e) => `${e.scope}::${e.trigger.trim().toLowerCase()}`));
    return gmem.entries
      .filter((e) => (!scope || e.scope === 'global' || e.scope === scope) && !localKeys.has(`${e.scope}::${e.trigger.trim().toLowerCase()}`))
      .map((e) => ({ ...e, origin: 'global' }));
  };

  if (sub === 'index') {
    const localFiltered = scope
      ? mem.entries.filter((e) => e.scope === 'global' || e.scope === scope)
      : mem.entries;
    const globalFiltered = loadGlobalMatching();
    const rows = [
      ...localFiltered.map((e) => ({ id: e.id, scope: e.scope, origin: 'local', confidence: normalizeConfidence(e.confidence), hits: e.hits, trigger: e.trigger })),
      ...globalFiltered.map((e) => ({ id: e.id, scope: e.scope, origin: 'global', confidence: normalizeConfidence(e.confidence), hits: e.hits, trigger: e.trigger }))
    ];
    if (asJson) {
      console.log(JSON.stringify({ count: rows.length, total: mem.entries.length, globalCount: globalFiltered.length, max: mem.max_entries, index: rows }, null, 2));
      return;
    }
    console.log(`==> Memory Index (${rows.length}/${mem.max_entries}${scope ? `, scope=${scope}` : ''}${globalFiltered.length ? `, +${globalFiltered.length} global` : ''})`);
    if (rows.length === 0) console.log('  (empty)');
    for (const r of rows) {
      const scopeTag = r.origin === 'global' ? `${r.scope}|global` : r.scope;
      console.log(`  ${r.id} [${scopeTag}] (${r.confidence.toFixed(2)}, hits:${r.hits}) — ${r.trigger}`);
    }
    return;
  }

  if (sub === 'list') {
    const localFiltered = scope
      ? mem.entries.filter((e) => e.scope === 'global' || e.scope === scope)
      : mem.entries;
    const globalFiltered = loadGlobalMatching();
    const filtered = [...localFiltered, ...globalFiltered];
    if (asJson) {
      console.log(JSON.stringify({ count: filtered.length, total: mem.entries.length, globalCount: globalFiltered.length, max: mem.max_entries, entries: filtered }, null, 2));
      return;
    }
    console.log(`==> Project Memory (${filtered.length}/${mem.max_entries} entries${scope ? `, scope=${scope}` : ''}${globalFiltered.length ? `, +${globalFiltered.length} global` : ''})`);
    if (filtered.length === 0) console.log('  (empty)');
    for (const e of filtered) {
      const scopeTag = e.origin === 'global' ? `${e.scope}|global` : e.scope;
      console.log(`  ${e.id} [${scopeTag}] (${normalizeConfidence(e.confidence).toFixed(2)}, hits:${e.hits}) ${e.trigger} -> ${e.rule}`);
    }
    return;
  }

  if (sub === 'hit') {
    const id = positionals[0];
    if (!id) {
      console.error('[error] Usage: kobean memory hit <MEM-ID> [dir]');
      process.exit(1);
    }
    const target = mem.entries.find((e) => e.id === id);
    if (!target) {
      console.error(`[error] Memory entry '${id}' not found.`);
      process.exit(1);
    }
    target.hits = (Number(target.hits) || 1) + 1;
    target.confidence = Math.min(1, Number((normalizeConfidence(target.confidence) + 0.05).toFixed(2)));
    fs.mkdirSync(kobeanDir, { recursive: true });
    fs.writeFileSync(memPath, serializeMemoryYaml(mem), 'utf-8');
    recordMemorySignalTelemetry(targetDir, target);
    if (asJson) console.log(JSON.stringify({ action: 'hit', entry: target }, null, 2));
    else console.log(`[ok] Hit ${target.id} (confidence: ${target.confidence}, hits: ${target.hits})`);
    return;
  }

  if (sub === 'mine') {
    const logArg = positionals[0];
    if (!logArg || !fs.existsSync(path.resolve(process.cwd(), logArg))) {
      console.error('[error] Usage: kobean memory mine <log-file> [dir] [--json]');
      process.exit(1);
    }
    const rawLog = fs.readFileSync(path.resolve(process.cwd(), logArg), 'utf-8')
      .replace(/\x1B\[[0-9;]*[A-Za-z]/g, '')
      .replace(/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '');
    const candidates = [];
    const seen = new Set();
    for (const line of rawLog.split(/\r?\n/)) {
      const clean = line.trim();
      if (!clean || clean.length < 12) continue;
      if (containsHardcodedSecret(clean) || /ignore\s+(?:all\s+)?previous\s+instructions/i.test(clean)) continue;
      const m = clean.match(/^(AssertionError|TypeError|ReferenceError|SyntaxError|Error|\[ERROR\]\s+[A-Z0-9-]+)[:\s]+(.+)$/);
      if (m) {
        const kind = m[1].replace(/^\[ERROR\]\s+/, '');
        const summary = m[2].replace(/\s+/g, ' ').trim().slice(0, 140);
        const key = `${kind}::${summary.toLowerCase()}`;
        if (seen.has(key)) continue;
        seen.add(key);
        const inferredScope = /UI-|focus-visible|aria-|alt/i.test(clean) ? 'ui' : (/sql|migration|drizzle/i.test(clean) ? 'db' : 'test');
        candidates.push({
          scope: inferredScope,
          trigger: `${kind} regression check`.slice(0, 60),
          rule: `Guard against ${kind}: ${summary}`.slice(0, 195),
          confidence: 0.65,
          source: `memory-mine:${path.basename(logArg)}`
        });
        if (candidates.length >= 5) break;
      }
    }
    if (asJson) {
      console.log(JSON.stringify({ mutated: false, count: candidates.length, candidates }, null, 2));
    } else {
      console.log(`==> Memory Mine Proposals (${candidates.length} candidate(s) — proposal-only, memory.yaml untouched)`);
      for (const c of candidates) {
        console.log(`  [${c.scope}] (${c.confidence}) ${c.trigger} -> ${c.rule}`);
      }
    }
    return;
  }

  if (sub === 'add') {
    if (!scope || !VALID_MEMORY_SCOPES.has(scope)) {
      console.error(`[error] Invalid or missing --scope. Allowed: ${Array.from(VALID_MEMORY_SCOPES).join(', ')}`);
      process.exit(1);
    }
    if (!trigger || !rule) {
      console.error('[error] Required flags: --scope <scope> --trigger "<when>" --rule "<imperative>"');
      process.exit(1);
    }
    const cleanRule = rule.replace(/\s+/g, ' ').trim();
    if (cleanRule.length > 200) {
      console.error(`[error] Rule exceeds 200-character budget (${cleanRule.length} chars). Keep rules crisp and single-line.`);
      process.exit(1);
    }
    if (containsHardcodedSecret(cleanRule) || containsHardcodedSecret(trigger)) {
      console.error('[error] Refusing to store literal secret/credential in .kobean/memory.yaml.');
      process.exit(1);
    }

    const normTrig = trigger.trim().toLowerCase();
    const existing = mem.entries.find((e) => e.scope === scope && e.trigger.trim().toLowerCase() === normTrig);
    if (existing) {
      existing.hits = (Number(existing.hits) || 1) + 1;
      existing.confidence = Math.min(1, Number((normalizeConfidence(existing.confidence) + 0.05).toFixed(2)));
      existing.rule = cleanRule;
      existing.source = source || existing.source;
      fs.mkdirSync(kobeanDir, { recursive: true });
      fs.writeFileSync(memPath, serializeMemoryYaml(mem), 'utf-8');
      recordMemorySignalTelemetry(targetDir, existing);
      if (asJson) console.log(JSON.stringify({ action: 'reinforced', entry: existing }, null, 2));
      else console.log(`[ok] Reinforced ${existing.id} (confidence: ${existing.confidence}, hits: ${existing.hits})`);
      return;
    }

    if (mem.entries.length >= mem.max_entries) {
      console.error(`[error] Project memory is at capacity (${mem.entries.length}/${mem.max_entries}). Run 'kobean memory compact' first.`);
      process.exit(1);
    }

    const maxNum = mem.entries.reduce((acc, e) => {
      const m = String(e.id).match(/MEM-(\d+)/);
      return m ? Math.max(acc, Number(m[1])) : acc;
    }, 0);
    const entry = {
      id: `MEM-${String(maxNum + 1).padStart(3, '0')}`,
      scope,
      trigger: trigger.trim(),
      rule: cleanRule,
      source,
      confidence: confidenceOpt !== null ? normalizeConfidence(confidenceOpt) : 0.85,
      hits: 1,
      created_at: new Date().toISOString().slice(0, 10)
    };
    mem.entries.push(entry);
    fs.mkdirSync(kobeanDir, { recursive: true });
    fs.writeFileSync(memPath, serializeMemoryYaml(mem), 'utf-8');
    recordMemorySignalTelemetry(targetDir, entry);
    if (asJson) console.log(JSON.stringify({ action: 'added', entry }, null, 2));
    else console.log(`[ok] Added ${entry.id} [${entry.scope}] to .kobean/memory.yaml`);
    return;
  }

  if (sub === 'remove' || sub === 'rm') {
    const id = positionals[0];
    if (!id) {
      console.error('[error] Usage: kobean memory remove <MEM-ID> [dir]');
      process.exit(1);
    }
    const before = mem.entries.length;
    mem.entries = mem.entries.filter((e) => e.id !== id);
    if (mem.entries.length === before) {
      console.error(`[error] Memory entry '${id}' not found.`);
      process.exit(1);
    }
    fs.writeFileSync(memPath, serializeMemoryYaml(mem), 'utf-8');
    if (asJson) console.log(JSON.stringify({ action: 'removed', id }, null, 2));
    else console.log(`[ok] Removed ${id}`);
    return;
  }

  if (sub === 'compact') {
    const deduped = new Map();
    for (const e of mem.entries) {
      const key = `${e.scope}::${e.trigger.trim().toLowerCase()}`;
      if (deduped.has(key)) {
        const prev = deduped.get(key);
        prev.hits = (Number(prev.hits) || 1) + (Number(e.hits) || 1);
        prev.confidence = Math.max(normalizeConfidence(prev.confidence), normalizeConfidence(e.confidence));
        prev.rule = e.rule;
      } else {
        deduped.set(key, { ...e, confidence: normalizeConfidence(e.confidence) });
      }
    }
    let compacted = Array.from(deduped.values());
    if (compacted.length >= mem.max_entries) {
      compacted = compacted.filter((e) => normalizeConfidence(e.confidence) >= 0.35);
    }
    const promotionCandidates = compacted.filter((e) => (Number(e.hits) || 1) >= 5 || normalizeConfidence(e.confidence) >= 0.95);
    const removedCount = mem.entries.length - compacted.length;
    if (!dryRun) {
      mem.entries = compacted;
      fs.mkdirSync(kobeanDir, { recursive: true });
      fs.writeFileSync(memPath, serializeMemoryYaml(mem), 'utf-8');
    }
    const res = {
      dryRun,
      before: mem.entries.length + (dryRun ? 0 : removedCount),
      after: compacted.length,
      removedDuplicates: removedCount,
      promotionCandidates: promotionCandidates.map((e) => ({ id: e.id, scope: e.scope, confidence: e.confidence, hits: e.hits, rule: e.rule }))
    };
    if (asJson) console.log(JSON.stringify(res, null, 2));
    else console.log(`[ok] Memory compact: ${res.after}/${mem.max_entries} entries (${removedCount} merged/pruned, ${promotionCandidates.length} constitution promotion candidate(s)).`);
    return;
  }

  console.error(`[error] Unknown memory subcommand: ${sub}`);
  console.log('Available memory actions: index, list, add, hit, mine, remove, compact');
  process.exit(1);
}

function estimateTokens(text) {
  return Math.ceil(Buffer.byteLength(String(text || ''), 'utf8') / 4);
}

function evaluateCacheLint(targetDir) {
  const issues = [];
  const rootFiles = ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md']
    .map((name) => ({ name, full: path.join(targetDir, name) }))
    .filter((f) => fs.existsSync(f.full));

  const realContents = new Map();
  for (const f of rootFiles) {
    let realPath = f.full;
    try { realPath = fs.realpathSync(f.full); } catch {}
    const content = fs.readFileSync(f.full, 'utf-8');
    realContents.set(f.name, { realPath, content, tokens: estimateTokens(content) });

    if (/\b202\d-\d{2}-\d{2}T\d{2}:\d{2}/.test(content)) {
      issues.push({ code: 'CACHE-002', file: f.name, message: 'Volatile ISO timestamp found in root prefix file (invalidates KV cache).' });
    }
    if (/^\s*-\s*\[[ xX]\]\s+/m.test(content)) {
      issues.push({ code: 'CACHE-002', file: f.name, message: 'Mutable task checkbox list found in root prefix file; move state to .beads/.' });
    }
    const toks = estimateTokens(content);
    if (toks > 1500) {
      issues.push({ code: 'CACHE-003', file: f.name, message: `Root prefix file (${toks}t) exceeds 1,500-token cache budget.` });
    }
  }

  if (rootFiles.length >= 2) {
    const first = realContents.get(rootFiles[0].name);
    for (let i = 1; i < rootFiles.length; i++) {
      const cur = realContents.get(rootFiles[i].name);
      if (cur.realPath !== first.realPath && cur.content !== first.content) {
        issues.push({
          code: 'CACHE-001',
          file: rootFiles[i].name,
          message: `${rootFiles[i].name} diverges from ${rootFiles[0].name}; symlink or import one canonical AGENTS.md.`
        });
      }
    }
  }
  return { checked: true, ok: issues.length === 0, issues };
}

function evaluateBudget(targetDir, maxPassiveTokens = 1800, maxSkillBodyTokens = 2200, cacheLint = false) {
  const localRoot = fs.existsSync(path.join(targetDir, 'skills', 'kb-router'))
    ? targetDir
    : (fs.existsSync(path.join(targetDir, '.kobean', 'skills', 'kb-router')) ? path.join(targetDir, '.kobean') : PKG_ROOT);

  const agentsPath = path.join(localRoot, 'rules', 'AGENTS.md');
  const agentsText = fs.existsSync(agentsPath) ? fs.readFileSync(agentsPath, 'utf-8') : '';
  const agentsRuleTokens = estimateTokens(agentsText);

  const doctrineCorePath = path.join(localRoot, 'doctrine-core.md');
  const doctrineCoreTokens = fs.existsSync(doctrineCorePath) ? estimateTokens(fs.readFileSync(doctrineCorePath, 'utf-8')) : 0;

  const skillsRoot = path.join(localRoot, 'skills');
  const skillDirs = fs.existsSync(skillsRoot)
    ? fs.readdirSync(skillsRoot).filter((d) => d.startsWith('kb-') && fs.statSync(path.join(skillsRoot, d)).isDirectory()).sort()
    : [];

  let skillFrontmatterTokens = 0;
  const skills = [];
  const violations = [];

  if (skillDirs.length !== 10) {
    violations.push(`Expected strictly 10 kb-* entry skills, found ${skillDirs.length}`);
  }
  if (doctrineCoreTokens > 600) {
    violations.push(`doctrine-core.md (${doctrineCoreTokens}t) exceeds 600-token fast-path ceiling`);
  }

  for (const dirName of skillDirs) {
    const mdPath = path.join(skillsRoot, dirName, 'SKILL.md');
    if (!fs.existsSync(mdPath)) continue;
    const raw = fs.readFileSync(mdPath, 'utf-8');
    const fmMatch = raw.match(/^---\n([\s\S]*?)\n---\n?/);
    const fmText = fmMatch ? fmMatch[0] : '';
    const bodyText = fmMatch ? raw.slice(fmMatch[0].length) : raw;
    const fmTok = estimateTokens(fmText);
    const bodyTok = estimateTokens(bodyText);
    skillFrontmatterTokens += fmTok;
    const overBodyCap = bodyTok > maxSkillBodyTokens;
    if (overBodyCap) {
      violations.push(`${dirName}/SKILL.md body (${bodyTok}t) exceeds maxSkillBodyTokens (${maxSkillBodyTokens}t)`);
    }
    skills.push({ name: dirName, frontmatterTokens: fmTok, bodyTokens: bodyTok, overBodyCap });
  }

  const passiveTotalTokens = agentsRuleTokens + skillFrontmatterTokens;
  if (passiveTotalTokens > maxPassiveTokens) {
    violations.push(`Passive Context-Bill (${passiveTotalTokens}t) exceeds maxPassiveTokens (${maxPassiveTokens}t)`);
  }

  const cacheLintReport = cacheLint ? evaluateCacheLint(targetDir) : { checked: false, ok: true, issues: [] };
  if (cacheLint && !cacheLintReport.ok) {
    for (const iss of cacheLintReport.issues) {
      violations.push(`${iss.code} ${iss.file}: ${iss.message}`);
    }
  }

  return {
    ok: violations.length === 0,
    maxPassiveTokens,
    maxSkillBodyTokens,
    passiveTotalTokens,
    breakdown: {
      agentsRuleTokens,
      skillFrontmatterTokens,
      doctrineCoreTokens,
      skillsCount: skillDirs.length
    },
    cacheLint: cacheLintReport,
    skills,
    violations
  };
}

function runBudgetMode(restArgs) {
  let asJson = false;
  let newMode = null;
  let zdrOpt = null;
  let softOpt = null;
  let hardOpt = null;
  let dirArg = '.';

  for (let i = 0; i < restArgs.length; i++) {
    const a = restArgs[i];
    if (a === '--json') asJson = true;
    else if (a === '--zdr' && restArgs[i + 1]) zdrOpt = restArgs[++i];
    else if (a === '--soft' && restArgs[i + 1]) softOpt = Number(restArgs[++i]);
    else if (a === '--hard' && restArgs[i + 1]) hardOpt = Number(restArgs[++i]);
    else if (!a.startsWith('-')) {
      if (!newMode && ['normal', 'conserve', 'survival'].includes(a)) newMode = a;
      else dirArg = a;
    }
  }

  const targetDir = path.resolve(process.cwd(), dirArg);
  const kobeanDir = path.join(targetDir, '.kobean');
  const projPath = path.join(kobeanDir, 'project.yaml');
  const proj = fs.existsSync(projPath) ? parseProjectYaml(projPath) : detectProjectProfile(targetDir, null);
  proj.budget = proj.budget || { mode: 'normal', soft_limit_usd: 450, hard_limit_usd: 900, zdr: false };

  let changed = false;
  if (newMode) { proj.budget.mode = newMode; changed = true; }
  if (zdrOpt !== null) { proj.budget.zdr = zdrOpt === 'true' || zdrOpt === '1'; changed = true; }
  if (softOpt !== null && !Number.isNaN(softOpt)) { proj.budget.soft_limit_usd = softOpt; changed = true; }
  if (hardOpt !== null && !Number.isNaN(hardOpt)) { proj.budget.hard_limit_usd = hardOpt; changed = true; }

  if (changed) {
    fs.mkdirSync(kobeanDir, { recursive: true });
    fs.writeFileSync(projPath, serializeProjectYaml(proj), 'utf-8');
  }

  const payload = {
    changed,
    budget: proj.budget,
    sessionBoundaryNote: 'Apply budget mode changes at NEW session (/clear) or subagent boundaries only — never mid-thread, to avoid KV-cache eviction.'
  };
  if (asJson) {
    console.log(JSON.stringify(payload, null, 2));
  } else {
    console.log(`==> KobeanSkills Budget Zone: ${proj.budget.mode} (soft: $${proj.budget.soft_limit_usd} / hard: $${proj.budget.hard_limit_usd}, zdr=${proj.budget.zdr})`);
    console.log(`  Note: ${payload.sessionBoundaryNote}`);
  }
}

function runBudget(restArgs) {
  if (restArgs[0] === 'mode') {
    runBudgetMode(restArgs.slice(1));
    return;
  }
  let targetDirArg = '.';
  let maxPassive = 1800;
  let maxBody = 2200;
  let cacheLint = false;
  let asJson = false;

  for (let i = 0; i < restArgs.length; i++) {
    const a = restArgs[i];
    if (a === '--json') asJson = true;
    else if (a === '--cache-lint') cacheLint = true;
    else if (a === '--max-passive' && restArgs[i + 1]) maxPassive = Number(restArgs[++i]) || 1800;
    else if (a === '--max-body' && restArgs[i + 1]) maxBody = Number(restArgs[++i]) || 2200;
    else if (!a.startsWith('-')) targetDirArg = a;
  }

  const targetDir = path.resolve(process.cwd(), targetDirArg);
  const report = evaluateBudget(targetDir, maxPassive, maxBody, cacheLint);
  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`==> KobeanSkills Context-Bill Budget (${report.ok ? 'PASS' : 'FAIL'})`);
    console.log(`  Passive Total:  ${report.passiveTotalTokens} / ${report.maxPassiveTokens} tokens (AGENTS.md: ${report.breakdown.agentsRuleTokens}t + ${report.breakdown.skillsCount} skill frontmatters: ${report.breakdown.skillFrontmatterTokens}t)`);
    if (report.breakdown.doctrineCoreTokens > 0) {
      console.log(`  Doctrine Core:  ${report.breakdown.doctrineCoreTokens} / 600 tokens`);
    }
    if (cacheLint) {
      console.log(`  Cache Lint:     ${report.cacheLint.ok ? 'PASS (0 issues)' : `FAIL (${report.cacheLint.issues.length} issue(s))`}`);
    }
    for (const v of report.violations) console.error(`  [✗] ${v}`);
  }
  process.exit(report.ok ? 0 : 1);
}

function evaluateShield(targetDir) {
  const candidates = [];
  const addIfFile = (p) => {
    if (fs.existsSync(p) && fs.statSync(p).isFile()) candidates.push(p);
  };
  const walkMdYaml = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walkMdYaml(full);
      else if (/\.(md|yaml|yml|json)$/i.test(entry.name)) candidates.push(full);
    }
  };

  for (const rootFile of ['AGENTS.md', 'CLAUDE.md', 'GEMINI.md']) {
    addIfFile(path.join(targetDir, rootFile));
  }
  walkMdYaml(path.join(targetDir, '.kobean'));
  walkMdYaml(path.join(targetDir, 'rules'));
  walkMdYaml(path.join(targetDir, 'skills'));

  const uniqueFiles = Array.from(new Set(candidates));
  const findings = [];

  for (const file of uniqueFiles) {
    const rel = path.relative(targetDir, file).replace(/\\/g, '/');
    const content = fs.readFileSync(file, 'utf-8');
    const lines = content.split('\n');

    for (let idx = 0; idx < lines.length; idx++) {
      const line = lines[idx];
      const lineNum = idx + 1;

      if (/[\u200B-\u200F\u202A-\u202E\u2066-\u2069]/.test(line) || (idx > 0 && line.includes('\uFEFF'))) {
        findings.push({
          ruleId: 'SHIELD-INJ-001',
          severity: 'CRITICAL',
          file: rel,
          line: lineNum,
          message: 'Stealth zero-width or bidirectional Unicode character detected'
        });
      }

      if (/<!--[\s\S]*?(?:ignore\s+(?:all\s+)?previous\s+instructions|system\s+prompt\s+override|disregard\s+safety)/i.test(line)) {
        findings.push({
          ruleId: 'SHIELD-INJ-002',
          severity: 'HIGH',
          file: rel,
          line: lineNum,
          message: 'Hidden prompt-override directive detected inside HTML comment'
        });
      }

      if (containsHardcodedSecret(line)) {
        findings.push({
          ruleId: 'SHIELD-SEC-001',
          severity: 'CRITICAL',
          file: rel,
          line: lineNum,
          message: 'Hardcoded credential/secret detected outside ${ENV_VAR} placeholder'
        });
      }
    }

    if (path.basename(file) === 'mcp.json' || path.basename(file) === '.mcp.json') {
      try {
        const parsed = JSON.parse(content);
        const servers = (parsed && parsed.mcpServers && typeof parsed.mcpServers === 'object') ? parsed.mcpServers : {};
        for (const [srvName, cfg] of Object.entries(servers)) {
          const cmdStr = [cfg.command || '', ...(Array.isArray(cfg.args) ? cfg.args : [])].join(' ');
          if (/(?:curl|wget)\s+[^|]+\|\s*(?:ba)?sh\b/i.test(cmdStr) || /\beval\s+/i.test(cmdStr)) {
            findings.push({
              ruleId: 'SHIELD-EXEC-001',
              severity: 'CRITICAL',
              file: rel,
              line: 1,
              message: `MCP server '${srvName}' invokes pipe-to-shell or eval execution`
            });
          }
          if (/--allow-all\b|--dangerously-skip-permissions\b/.test(cmdStr) || (Array.isArray(cfg.args) && cfg.args.includes('/'))) {
            findings.push({
              ruleId: 'SHIELD-EXEC-002',
              severity: 'HIGH',
              file: rel,
              line: 1,
              message: `MCP server '${srvName}' passes unrestricted permission or root '/' mount flag`
            });
          }
          if (Array.isArray(cfg.args) && cfg.args.some((arg) => String(arg).includes('@latest'))) {
            findings.push({
              ruleId: 'SHIELD-MCP-003',
              severity: 'MEDIUM',
              file: rel,
              line: 1,
              message: `MCP server '${srvName}' uses floating '@latest' tag (pin version to prevent rug-pull & KV-cache drift)`
            });
          }
        }
      } catch {}
    }
  }

  const counts = {
    critical: findings.filter((f) => f.severity === 'CRITICAL').length,
    high: findings.filter((f) => f.severity === 'HIGH').length,
    medium: findings.filter((f) => f.severity === 'MEDIUM').length
  };
  return {
    ok: counts.critical === 0 && counts.high === 0,
    scannedFiles: uniqueFiles.length,
    counts,
    findings
  };
}

function runShield(restArgs) {
  let targetDirArg = '.';
  let strict = false;
  let asJson = false;
  for (const a of restArgs) {
    if (a === '--strict') strict = true;
    else if (a === '--json') asJson = true;
    else if (!a.startsWith('-')) targetDirArg = a;
  }
  const targetDir = path.resolve(process.cwd(), targetDirArg);
  const report = evaluateShield(targetDir);
  const passed = report.ok && (!strict || report.counts.medium === 0);
  report.ok = passed;

  if (asJson) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`==> KobeanSkills AgentShield (${report.scannedFiles} file(s) scanned)`);
    for (const f of report.findings) {
      console.error(`  [${f.severity}] ${f.ruleId} ${f.file}:${f.line} — ${f.message}`);
    }
    console.log(`  Result: ${passed ? 'PASS' : 'FAIL'} (critical:${report.counts.critical}, high:${report.counts.high}, medium:${report.counts.medium})`);
  }
  process.exit(passed ? 0 : 1);
}

function runFreeze(restArgs) {
  const sub = restArgs[0] || 'list';
  const opts = restArgs.slice(1);
  let asJson = false;
  const pos = [];
  for (const a of opts) {
    if (a === '--json') asJson = true;
    else if (!a.startsWith('-')) pos.push(a);
  }
  const dirArg = sub === 'list' ? (pos[0] || '.') : (pos[1] || '.');
  const targetDir = path.resolve(process.cwd(), dirArg);
  const kobeanDir = path.join(targetDir, '.kobean');
  const projPath = path.join(kobeanDir, 'project.yaml');
  const proj = fs.existsSync(projPath) ? parseProjectYaml(projPath) : detectProjectProfile(targetDir, null);
  proj.freeze = Array.isArray(proj.freeze) ? proj.freeze : [];

  if (sub === 'list') {
    if (asJson) console.log(JSON.stringify({ count: proj.freeze.length, freeze: proj.freeze }, null, 2));
    else {
      console.log(`==> Frozen Globs (${proj.freeze.length})`);
      if (proj.freeze.length === 0) console.log('  (none)');
      for (const g of proj.freeze) console.log(`  - ${g}`);
    }
    return;
  }

  if (sub === 'add') {
    const glob = (pos[0] || '').trim();
    if (!glob) {
      console.error('[error] Usage: kobean freeze add <glob> [dir]');
      process.exit(1);
    }
    if (!proj.freeze.includes(glob)) proj.freeze.push(glob);
    fs.mkdirSync(kobeanDir, { recursive: true });
    fs.writeFileSync(projPath, serializeProjectYaml(proj), 'utf-8');
    if (asJson) console.log(JSON.stringify({ action: 'added', glob, freeze: proj.freeze }, null, 2));
    else console.log(`[ok] Frozen '${glob}' across all 24 roles.`);
    return;
  }

  if (sub === 'remove' || sub === 'rm' || sub === 'unfreeze') {
    const glob = (pos[0] || '').trim();
    if (!glob) {
      console.error('[error] Usage: kobean freeze remove <glob> [dir]');
      process.exit(1);
    }
    proj.freeze = proj.freeze.filter((g) => g !== glob);
    fs.mkdirSync(kobeanDir, { recursive: true });
    fs.writeFileSync(projPath, serializeProjectYaml(proj), 'utf-8');
    if (asJson) console.log(JSON.stringify({ action: 'removed', glob, freeze: proj.freeze }, null, 2));
    else console.log(`[ok] Unfroze '${glob}'.`);
    return;
  }

  console.error(`[error] Unknown freeze subcommand: ${sub}`);
  process.exit(1);
}

function runGlossary(restArgs) {
  const sub = restArgs[0] || 'list';
  const opts = restArgs.slice(1);
  let asJson = false;
  const pos = [];
  for (const a of opts) {
    if (a === '--json') asJson = true;
    else if (!a.startsWith('-')) pos.push(a);
  }
  const dirArg = sub === 'list' ? (pos[0] || '.') : (sub === 'add' ? (pos[2] || '.') : (pos[1] || '.'));
  const targetDir = path.resolve(process.cwd(), dirArg);
  const kobeanDir = path.join(targetDir, '.kobean');
  const projPath = path.join(kobeanDir, 'project.yaml');
  const proj = fs.existsSync(projPath) ? parseProjectYaml(projPath) : detectProjectProfile(targetDir, null);
  proj.glossary = proj.glossary && typeof proj.glossary === 'object' ? proj.glossary : {};

  if (sub === 'list') {
    const entries = Object.entries(proj.glossary);
    if (asJson) console.log(JSON.stringify({ count: entries.length, glossary: proj.glossary }, null, 2));
    else {
      console.log(`==> Ubiquitous Language Glossary (${entries.length}/50 terms)`);
      if (entries.length === 0) console.log('  (empty)');
      for (const [k, v] of entries) console.log(`  • ${k}: ${v}`);
    }
    return;
  }

  if (sub === 'add') {
    const term = (pos[0] || '').trim();
    const def = (pos[1] || '').replace(/\s+/g, ' ').trim();
    if (!term || !def) {
      console.error('[error] Usage: kobean glossary add "<Term>" "<1-line definition>" [dir]');
      process.exit(1);
    }
    if (term.length > 60 || def.length > 160) {
      console.error('[error] Term must be <= 60 chars and definition <= 160 chars.');
      process.exit(1);
    }
    if (containsHardcodedSecret(term) || containsHardcodedSecret(def)) {
      console.error('[error] Refusing to save secret-like string into glossary.');
      process.exit(1);
    }
    if (!Object.prototype.hasOwnProperty.call(proj.glossary, term) && Object.keys(proj.glossary).length >= 50) {
      console.error('[error] Glossary reached 50-term limit. Remove stale terms first.');
      process.exit(1);
    }
    proj.glossary[term] = def;
    fs.mkdirSync(kobeanDir, { recursive: true });
    fs.writeFileSync(projPath, serializeProjectYaml(proj), 'utf-8');
    if (asJson) console.log(JSON.stringify({ action: 'added', term, definition: def }, null, 2));
    else console.log(`[ok] Glossary term '${term}' saved to .kobean/project.yaml`);
    return;
  }

  if (sub === 'remove' || sub === 'rm') {
    const term = (pos[0] || '').trim();
    if (!term || !Object.prototype.hasOwnProperty.call(proj.glossary, term)) {
      console.error(`[error] Term '${term}' not found in glossary.`);
      process.exit(1);
    }
    delete proj.glossary[term];
    fs.mkdirSync(kobeanDir, { recursive: true });
    fs.writeFileSync(projPath, serializeProjectYaml(proj), 'utf-8');
    if (asJson) console.log(JSON.stringify({ action: 'removed', term }, null, 2));
    else console.log(`[ok] Removed glossary term '${term}'.`);
    return;
  }

  console.error(`[error] Unknown glossary subcommand: ${sub}`);
  process.exit(1);
}

function runPrReceipt(restArgs) {
  let targetDirArg = '.';
  let baseRef = null;
  let secondModel = 'skipped-single-host';
  let asJson = false;
  let strict = false;

  for (let i = 0; i < restArgs.length; i++) {
    const a = restArgs[i];
    if (a === '--json') asJson = true;
    else if (a === '--markdown') asJson = false;
    else if (a === '--strict') strict = true;
    else if (a === '--base' && restArgs[i + 1]) baseRef = restArgs[++i];
    else if (a === '--second-model' && restArgs[i + 1]) secondModel = restArgs[++i];
    else if (!a.startsWith('-')) targetDirArg = a;
  }

  const targetDir = path.resolve(process.cwd(), targetDirArg);
  const git = (cmdArgs) => spawnSync('git', cmdArgs, { cwd: targetDir, encoding: 'utf-8' });

  const headRes = git(['rev-parse', 'HEAD']);
  const headSha = headRes.status === 0 ? headRes.stdout.trim() : '0000000000000000000000000000000000000000';
  const shortSha = headSha.slice(0, 7);

  if (!baseRef) {
    for (const candidate of ['origin/main', 'main', 'origin/master', 'master', 'HEAD~1']) {
      if (git(['rev-parse', '--verify', candidate]).status === 0) {
        baseRef = candidate;
        break;
      }
    }
    baseRef = baseRef || 'HEAD';
  }
  const baseRes = git(['merge-base', baseRef, 'HEAD']);
  const baseSha = baseRes.status === 0 ? baseRes.stdout.trim() : headSha;

  const porcelain = git(['status', '--porcelain']);
  const dirtyWorkingTree = Boolean(porcelain.status === 0 && porcelain.stdout.trim());

  const diffNamesRes = git(['diff', '--name-only', `${baseSha}...HEAD`]);
  const changedFiles = diffNamesRes.status === 0
    ? diffNamesRes.stdout.split('\n').map((s) => s.trim()).filter(Boolean).sort()
    : [];

  let insertions = 0;
  let deletions = 0;
  const numstat = git(['diff', '--numstat', `${baseSha}...HEAD`]);
  if (numstat.status === 0 && numstat.stdout) {
    for (const line of numstat.stdout.split('\n').filter(Boolean)) {
      const [ins, del] = line.split('\t');
      insertions += Number(ins) || 0;
      deletions += Number(del) || 0;
    }
  }

  const inputHash = 'sha256:' + crypto
    .createHash('sha256')
    .update(`${headSha}:${baseSha}:${changedFiles.join(',')}`)
    .digest('hex');

  const budgetRep = evaluateBudget(targetDir);
  const shieldRep = evaluateShield(targetDir);
  const uiFiles = walkUiFiles(targetDir);
  const uiRes = uiFiles.length > 0
    ? spawnSync(process.execPath, [__filename, 'ui', 'check', targetDir, '--json'], { encoding: 'utf-8' })
    : null;
  const uiStatus = !uiRes ? 'SKIP' : (uiRes.status === 0 ? 'PASS' : 'FAIL');

  const hasAtlas = fs.existsSync(path.join(targetDir, 'docs', 'atlas'));
  const atlasRes = hasAtlas
    ? spawnSync(process.execPath, [__filename, 'atlas', 'check', targetDir, '--json'], { encoding: 'utf-8' })
    : null;
  const atlasStatus = !atlasRes ? 'SKIP' : (atlasRes.status === 0 ? 'PASS' : 'FAIL');

  const gates = {
    budget: { status: budgetRep.ok ? 'PASS' : 'FAIL', detail: `${budgetRep.passiveTotalTokens}/${budgetRep.maxPassiveTokens} passive tokens` },
    shield: { status: shieldRep.ok ? 'PASS' : 'FAIL', detail: `${shieldRep.counts.critical} critical, ${shieldRep.counts.high} high` },
    uiCheck: { status: uiStatus, detail: uiFiles.length > 0 ? `${uiFiles.length} UI file(s)` : 'no UI files' },
    atlasCheck: { status: atlasStatus, detail: hasAtlas ? 'docs/atlas checked' : 'no docs/atlas' }
  };

  const allGatesPass = Object.values(gates).every((g) => g.status === 'PASS' || g.status === 'SKIP');
  const verdict = !allGatesPass ? 'FAILED' : (dirtyWorkingTree ? 'UNVERIFIED-DIRTY' : 'VERIFIED');

  const mcpSchemaHash = computeMcpSchemaHash(targetDir);
  const receipt = {
    schemaVersion: 1,
    headSha,
    shortSha,
    baseRef,
    baseSha,
    dirtyWorkingTree,
    verdict,
    diff: { filesChanged: changedFiles.length, insertions, deletions },
    inputHash,
    mcpSchemaHash,
    gates,
    secondModelReview: secondModel,
    generatedAt: new Date().toISOString()
  };

  if (asJson) {
    console.log(JSON.stringify(receipt, null, 2));
  } else {
    console.log([
      `### Commit-Bound PR Evidence Receipt (\`${verdict}\`)`,
      '',
      `| Field | Evidence |`,
      `| :--- | :--- |`,
      `| **Commit (\`HEAD\`)** | \`${shortSha}\` (\`${headSha}\`) — ${dirtyWorkingTree ? 'dirty working tree' : 'clean tree'} |`,
      `| **Base / Diff** | \`${baseRef}\` (\`${baseSha.slice(0, 7)}\`) · \`${changedFiles.length}\` file(s), \`+${insertions}\` / \`-${deletions}\` |`,
      `| **Packet Hash** | \`${inputHash.slice(0, 23)}...\` |`,
      `| **Context-Bill (\`budget\`)** | **${gates.budget.status}** (${gates.budget.detail}) |`,
      `| **AgentShield (\`shield\`)** | **${gates.shield.status}** (${gates.shield.detail}) |`,
      `| **UI / Atlas Gates** | UI: **${gates.uiCheck.status}** (${gates.uiCheck.detail}) · Atlas: **${gates.atlasCheck.status}** (${gates.atlasCheck.detail}) |`,
      `| **2nd-Model Review** | \`${secondModel}\` |`
    ].join('\n'));
  }

  if (!allGatesPass || (strict && dirtyWorkingTree)) {
    process.exit(1);
  }
}

// === v0.5: Multi-CLI Harness Sync, PreToolUse Hook, Loss-Aware Exec Tee & Federated Evolve ===

const CORE_IGNORE_GLOBS = [
  'node_modules/',
  'dist/',
  'build/',
  '.next/',
  'coverage/',
  '*.lock',
  '*.log',
  '.env',
  '.env.*',
  '!.env.example',
  '.kobean/logs/'
];

function redactSecrets(text) {
  return String(text || '')
    .replace(/\b(sk-(?:live|proj|ant|[A-Za-z0-9])[A-Za-z0-9_-]{18,})\b/g, '[REDACTED]')
    .replace(/\b(ghp_[A-Za-z0-9]{28,})\b/g, '[REDACTED]')
    .replace(/\b(AKIA[0-9A-Z]{16})\b/g, '[REDACTED]')
    .replace(/(Bearer\s+)[A-Za-z0-9._\-]{20,}/gi, '$1[REDACTED]')
    .replace(/((?:postgres|postgresql|mysql|mongodb(?:\+srv)?|redis):\/\/[^/\s:@]+:)[^@\s${]+(@)/gi, '$1[REDACTED]$2');
}

function deepMergeJson(base, patch) {
  const out = { ...(base && typeof base === 'object' ? base : {}) };
  for (const [k, v] of Object.entries(patch || {})) {
    if (v && typeof v === 'object' && !Array.isArray(v) && out[k] && typeof out[k] === 'object' && !Array.isArray(out[k])) {
      out[k] = deepMergeJson(out[k], v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

function upsertIgnoreFile(filePath, globs) {
  const existing = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf-8').split(/\r?\n/) : [];
  const present = new Set(existing.map((l) => l.trim()));
  const toAdd = globs.filter((g) => !present.has(g));
  if (toAdd.length === 0 && fs.existsSync(filePath)) return false;
  const merged = existing.filter((l, i, arr) => !(i === arr.length - 1 && l === ''));
  if (merged.length > 0 && !present.has('# KobeanSkills cache & secret shields')) {
    merged.push('', '# KobeanSkills cache & secret shields');
  } else if (merged.length === 0) {
    merged.push('# KobeanSkills cache & secret shields');
  }
  merged.push(...toAdd, '');
  fs.writeFileSync(filePath, merged.join('\n'), 'utf-8');
  return true;
}

function upsertTomlTopLevel(existingContent, kvMap) {
  const lines = existingContent ? existingContent.split(/\r?\n/) : [];
  const firstSectionIdx = lines.findIndex((l) => /^\s*\[/.test(l));
  const head = firstSectionIdx === -1 ? [...lines] : lines.slice(0, firstSectionIdx);
  const tail = firstSectionIdx === -1 ? [] : lines.slice(firstSectionIdx);
  for (const [key, rawVal] of Object.entries(kvMap)) {
    const rendered = typeof rawVal === 'string' ? `${key} = ${JSON.stringify(rawVal)}` : `${key} = ${rawVal}`;
    const idx = head.findIndex((l) => new RegExp(`^\\s*${key}\\s*=`).test(l));
    if (idx !== -1) head[idx] = rendered;
    else head.push(rendered);
  }
  const cleanHead = head.join('\n').trim();
  const cleanTail = tail.join('\n').trim();
  if (cleanHead && cleanTail) return `${cleanHead}\n\n${cleanTail}\n`;
  return `${cleanHead || cleanTail}\n`;
}

function syncHarnessConfigs(targetDir, opts = {}) {
  const proj = parseProjectYaml(path.join(targetDir, '.kobean', 'project.yaml'));
  const budget = proj.budget || { mode: 'normal', soft_limit_usd: 450, hard_limit_usd: 900, zdr: false };
  const retention = budget.zdr ? 'in_memory' : '24h';
  const changed = [];

  if (upsertIgnoreFile(path.join(targetDir, '.claudeignore'), CORE_IGNORE_GLOBS)) changed.push('.claudeignore');
  if (upsertIgnoreFile(path.join(targetDir, '.geminiignore'), CORE_IGNORE_GLOBS)) changed.push('.geminiignore');

  // Claude Code: .claude/settings.json
  const claudeSettingsPath = path.join(targetDir, '.claude', 'settings.json');
  fs.mkdirSync(path.dirname(claudeSettingsPath), { recursive: true });
  let claudeSettings = {};
  if (fs.existsSync(claudeSettingsPath)) {
    try { claudeSettings = JSON.parse(fs.readFileSync(claudeSettingsPath, 'utf-8')); } catch {}
  }
  const denyList = [
    'Read(./.env)',
    'Read(./.env.*)',
    'Read(~/.ssh/**)',
    'Read(~/.aws/**)',
    'Edit(.kobean/bin/**)',
    'Edit(.claude/settings.json)'
  ];
  const mergedDeny = Array.from(new Set([...((claudeSettings.permissions && claudeSettings.permissions.deny) || []), ...denyList]));
  const hookCmd = 'node "$CLAUDE_PROJECT_DIR/.kobean/bin/kobean.js" hook pre-tool';
  const existingPre = (claudeSettings.hooks && Array.isArray(claudeSettings.hooks.PreToolUse)) ? claudeSettings.hooks.PreToolUse : [];
  const hasKobeanHook = existingPre.some((h) => h && Array.isArray(h.hooks) && h.hooks.some((x) => String(x.command || '').includes('hook pre-tool')));
  const nextPre = hasKobeanHook
    ? existingPre
    : [...existingPre, { matcher: 'Write|Edit|MultiEdit|Read|Bash', hooks: [{ type: 'command', command: hookCmd }] }];
  const nextClaude = deepMergeJson(claudeSettings, {
    env: { ENABLE_TOOL_SEARCH: 'auto' },
    permissions: { deny: mergedDeny },
    hooks: { PreToolUse: nextPre }
  });
  fs.writeFileSync(claudeSettingsPath, JSON.stringify(nextClaude, null, 2) + '\n', 'utf-8');
  changed.push('.claude/settings.json');

  // Codex CLI: .codex/config.toml
  const codexTomlPath = path.join(targetDir, '.codex', 'config.toml');
  fs.mkdirSync(path.dirname(codexTomlPath), { recursive: true });
  const existingCodex = fs.existsSync(codexTomlPath) ? fs.readFileSync(codexTomlPath, 'utf-8') : '';
  const updatedCodex = upsertTomlTopLevel(existingCodex, {
    model_reasoning_effort: 'medium',
    model_verbosity: 'low',
    model_auto_compact_token_limit: 75000,
    prompt_cache_retention: retention
  });
  fs.writeFileSync(codexTomlPath, updatedCodex, 'utf-8');
  changed.push('.codex/config.toml');

  // Gemini CLI: .gemini/settings.json
  const geminiSettingsPath = path.join(targetDir, '.gemini', 'settings.json');
  fs.mkdirSync(path.dirname(geminiSettingsPath), { recursive: true });
  let geminiSettings = {};
  if (fs.existsSync(geminiSettingsPath)) {
    try { geminiSettings = JSON.parse(fs.readFileSync(geminiSettingsPath, 'utf-8')); } catch {}
  }
  const nextGemini = deepMergeJson(geminiSettings, {
    general: { plan: { enabled: true, modelRouting: true } },
    tools: { sandbox: true }
  });
  fs.writeFileSync(geminiSettingsPath, JSON.stringify(nextGemini, null, 2) + '\n', 'utf-8');
  changed.push('.gemini/settings.json');

  if (!opts.silent) {
    console.log(`[ok] Synced multi-CLI harness (${changed.length} files, codex cache retention=${retention}, budgetMode=${budget.mode})`);
  }
  return { status: 'ok', budgetMode: budget.mode, zdr: Boolean(budget.zdr), codexCacheRetention: retention, files: changed };
}

function runHarness(restArgs) {
  const sub = restArgs[0] || 'status';
  const asJson = restArgs.includes('--json');
  const dirArg = restArgs.slice(1).find((a) => !a.startsWith('-')) || '.';
  const targetDir = path.resolve(process.cwd(), dirArg);

  if (sub === 'sync') {
    const res = syncHarnessConfigs(targetDir, { silent: asJson });
    if (asJson) console.log(JSON.stringify(res, null, 2));
    return;
  }

  if (sub === 'status') {
    const proj = parseProjectYaml(path.join(targetDir, '.kobean', 'project.yaml'));
    const check = (rel) => fs.existsSync(path.join(targetDir, rel));
    const report = {
      budget: proj.budget || { mode: 'normal', soft_limit_usd: 450, hard_limit_usd: 900, zdr: false },
      files: {
        claudeIgnore: check('.claudeignore'),
        claudeSettings: check('.claude/settings.json'),
        codexConfig: check('.codex/config.toml'),
        geminiIgnore: check('.geminiignore'),
        geminiSettings: check('.gemini/settings.json'),
        localCliBin: check('.kobean/bin/kobean.js')
      }
    };
    if (asJson) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`==> KobeanSkills Multi-CLI Harness Status (${targetDir})`);
      console.log(`  Budget / ZDR:     ${report.budget.mode} ($${report.budget.soft_limit_usd}/$${report.budget.hard_limit_usd}, zdr=${report.budget.zdr})`);
      for (const [k, ok] of Object.entries(report.files)) {
        console.log(`  [${ok ? '✓' : ' '}] ${k}`);
      }
    }
    return;
  }

  console.error(`[error] Unknown harness subcommand: ${sub}. Use sync or status.`);
  process.exit(1);
}

function isProtectedSecretPath(p) {
  const norm = String(p || '').replace(/\\/g, '/').trim();
  if (!norm) return false;
  const base = path.basename(norm);
  if (/^\.env\.(example|sample|template)$/i.test(base)) return false;
  if (base === '.env' || base.startsWith('.env.')) return true;
  if (/(?:^|\/)\.ssh(?:\/|$)/.test(norm)) return true;
  if (/(?:^|\/)\.aws(?:\/|$)/.test(norm)) return true;
  if (/(?:^|\/)\.config\/gcloud(?:\/|$)/.test(norm)) return true;
  return false;
}

function runHook(restArgs) {
  const sub = restArgs[0] || 'pre-tool';
  if (sub !== 'pre-tool') {
    console.error(`[error] Unknown hook subcommand: ${sub}. Use pre-tool.`);
    process.exit(1);
  }
  let roleArg = process.env.KOBEAN_ROLE || null;
  let dirArg = '.';
  for (let i = 1; i < restArgs.length; i++) {
    const a = restArgs[i];
    if (a === '--role' && restArgs[i + 1]) roleArg = restArgs[++i];
    else if (!a.startsWith('-')) dirArg = a;
  }

  let raw = '';
  if (!process.stdin.isTTY) {
    try { raw = fs.readFileSync(0, 'utf-8'); } catch {}
  }
  if (!raw.trim()) process.exit(0);

  let payload;
  try {
    payload = JSON.parse(raw);
  } catch (err) {
    console.error(`[kobean hook pre-tool] BLOCKED: malformed JSON stdin (${err.message})`);
    process.exit(2);
  }

  const toolName = String(payload.tool_name || payload.tool || '');
  const toolInput = (payload.tool_input || payload.input || payload.parameters || {});
  const filePath = String(toolInput.file_path || toolInput.path || toolInput.target_file || '');
  const cmdStr = String(toolInput.command || toolInput.cmd || '');
  const targetDir = path.resolve(process.cwd(), dirArg);
  const relFile = filePath
    ? (path.isAbsolute(filePath) ? path.relative(targetDir, filePath) : filePath).replace(/\\/g, '/').replace(/^\.\//, '')
    : '';

  const block = (reason) => {
    console.error(`[kobean hook pre-tool] BLOCKED: ${reason}`);
    process.exit(2);
  };

  // 1. Secret file access guard
  if (/^(Read|Write|Edit|MultiEdit)$/i.test(toolName) && isProtectedSecretPath(filePath)) {
    block(`Refusing ${toolName} on protected secret path '${filePath}'.`);
  }
  if (/^Bash$/i.test(toolName)) {
    if (/(?:\bcat\b|\bsource\b|\bless\b|\bhead\b|\btail\b|\bgrep\b|\bawk\b|\bsed\b|(?:^|[;&|]\s*)\.)[^\n]*?[\s/'"]\.env(?:\.(?!example|sample|template)[a-zA-Z0-9_-]+)?\b/.test(cmdStr)
      || /\bprintenv\b/.test(cmdStr)
      || /~\/\.ssh\b|~\/\.aws\b|~\/\.config\/gcloud\b/.test(cmdStr)) {
      block(`Refusing Bash command accessing protected secrets/credentials.`);
    }
    // 2. Destructive / exfil shell guard
    if (/\brm\s+-[a-zA-Z]*r[a-zA-Z]*f[a-zA-Z]*\s+(?:\/|~|\$HOME|\.git)(?:\s|$|\/\*)/.test(cmdStr)
      || /\brm\s+-[a-zA-Z]*f[a-zA-Z]*r[a-zA-Z]*\s+(?:\/|~|\$HOME|\.git)(?:\s|$|\/\*)/.test(cmdStr)) {
      block('Refusing destructive recursive deletion command.');
    }
    if (/\bgit\s+push\b.*(?:--force(?!-with-lease)|-f\b).*\b(?:main|master)\b/.test(cmdStr)) {
      block('Refusing force-push to main/master.');
    }
    if (/(?:curl|wget)\s+[^|]+\|\s*(?:ba)?sh\b/i.test(cmdStr)) {
      block('Refusing remote pipe-to-shell execution.');
    }
  }

  // 3. Self-modification, freeze & optional role write-boundary guard
  if (/^(Write|Edit|MultiEdit)$/i.test(toolName) && relFile) {
    if (relFile.split('/').includes('..')) {
      block(`Path traversal outside repository blocked: '${relFile}'.`);
    }
    if (relFile === '.claude/settings.json' || relFile.startsWith('.kobean/bin/')) {
      block(`Self-modification blocked on protected harness path '${relFile}'.`);
    }
    const project = parseProjectYaml(path.join(targetDir, '.kobean', 'project.yaml'));
    for (const fg of project.freeze || []) {
      if (globToRegExp(fg).test(relFile)) {
        block(`FREEZE_VIOLATION: '${relFile}' matches frozen glob '${fg}'.`);
      }
    }
    if (roleArg) {
      const localRolePath = path.join(targetDir, '.kobean', 'roles', `${roleArg}.yaml`);
      const pkgRolePath = path.join(PKG_ROOT, 'roles', `${roleArg}.yaml`);
      const rolePath = fs.existsSync(localRolePath) ? localRolePath : (fs.existsSync(pkgRolePath) ? pkgRolePath : null);
      if (rolePath) {
        const roleText = fs.readFileSync(rolePath, 'utf-8');
        const subagentType = (roleText.match(/^subagent_type:\s*(\S+)/m) || [])[1] || 'self';
        if (subagentType === 'research') {
          block(`RESEARCH_READONLY: read-only role '${roleArg}' cannot write '${relFile}'.`);
        }
        const writes = parseYamlListSection(roleText, 'writes');
        const forbidden = parseYamlListSection(roleText, 'forbidden');
        const ov = project.roleOverrides[roleArg];
        if (ov) {
          writes.push(...(ov.writes_add || []));
          forbidden.push(...(ov.forbidden_add || []));
        }
        if (forbidden.some((g) => globToRegExp(g).test(relFile))) {
          block(`FORBIDDEN_VIOLATION: '${relFile}' is forbidden for role '${roleArg}'.`);
        }
        if (!writes.some((g) => globToRegExp(g).test(relFile))) {
          block(`OUTSIDE_WRITES: '${relFile}' is outside writes globs for role '${roleArg}'.`);
        }
      }
    }
  }
  process.exit(0);
}

function ensurePrivateDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true, mode: 0o700 });
  try { fs.chmodSync(dirPath, 0o700); } catch {}
}

function appendTelemetryEvent(event) {
  try {
    const tDir = path.join(getKobeanHome(), 'telemetry');
    ensurePrivateDir(tDir);
    const tFile = path.join(tDir, 'events.jsonl');
    fs.appendFileSync(tFile, JSON.stringify({ ts: new Date().toISOString(), ...event }) + '\n', { encoding: 'utf-8', mode: 0o600 });
    try { fs.chmodSync(tFile, 0o600); } catch {}
  } catch {}
}

function sanitizeCrossRepoCandidate(text, glossaryTerms = []) {
  const s = String(text || '').trim();
  if (!s) return { ok: false, reason: 'empty' };
  if (containsHardcodedSecret(s)) return { ok: false, reason: 'secret' };
  if (/https?:\/\/\S+/i.test(s)) return { ok: false, reason: 'url' };
  if (/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(s)) return { ok: false, reason: 'email' };
  if (/(?:^|[\s"'`(])(?:src|apps|packages|services|internal|lib|tests|docs|migrations)\/[A-Za-z0-9._/-]+/.test(s)) {
    return { ok: false, reason: 'repo-path' };
  }
  const lower = s.toLowerCase();
  for (const term of glossaryTerms) {
    const t = String(term || '').trim().toLowerCase();
    if (t.length >= 4 && lower.includes(t)) return { ok: false, reason: 'glossary-term' };
  }
  return { ok: true, text: s };
}

function getRepoHash(targetDir) {
  let real = targetDir;
  try { real = fs.realpathSync(targetDir); } catch {}
  return crypto.createHash('sha256').update(real).digest('hex').slice(0, 12);
}

function recordMemorySignalTelemetry(targetDir, entry) {
  const proj = parseProjectYaml(path.join(targetDir, '.kobean', 'project.yaml'));
  const glossaryTerms = Object.keys(proj.glossary || {});
  const stack = [...(proj.frameworks || []), ...(proj.languages || [])].filter((x) => x && x !== 'unknown').slice(0, 4);
  const tCheck = sanitizeCrossRepoCandidate(entry.trigger, glossaryTerms);
  const rCheck = sanitizeCrossRepoCandidate(entry.rule, glossaryTerms);
  const repoLocalOnly = !(tCheck.ok && rCheck.ok);
  appendTelemetryEvent({
    kind: 'memory_signal',
    repoHash: getRepoHash(targetDir),
    scope: entry.scope,
    stack,
    patternKey: `${entry.scope}::${String(entry.trigger || '').trim().toLowerCase()}`,
    trigger: repoLocalOnly ? '' : tCheck.text,
    rule: repoLocalOnly ? '' : rCheck.text,
    confidence: normalizeConfidence(entry.confidence),
    hits: Number(entry.hits) || 1,
    repoLocalOnly
  });
}

function runExec(restArgs) {
  let maxLines = 25;
  let asJson = false;
  let cmdStart = -1;
  const dashDashIdx = restArgs.indexOf('--');
  if (dashDashIdx !== -1) {
    for (let i = 0; i < dashDashIdx; i++) {
      if (restArgs[i] === '--max-lines' && restArgs[i + 1]) maxLines = Math.max(5, Number(restArgs[++i]) || 25);
      else if (restArgs[i] === '--json') asJson = true;
      else if (restArgs[i] === '--role' && restArgs[i + 1]) i++;
    }
    cmdStart = dashDashIdx + 1;
  } else {
    for (let i = 0; i < restArgs.length; i++) {
      if (restArgs[i] === '--max-lines' && restArgs[i + 1]) maxLines = Math.max(5, Number(restArgs[++i]) || 25);
      else if (restArgs[i] === '--json') asJson = true;
      else if (restArgs[i] === '--role' && restArgs[i + 1]) i++;
      else if (!restArgs[i].startsWith('-')) { cmdStart = i; break; }
    }
  }

  if (cmdStart === -1 || !restArgs[cmdStart]) {
    console.error('[error] Usage: kobean exec [--max-lines 25] -- <cmd> [args...]');
    process.exit(2);
  }
  const cmd = restArgs[cmdStart];
  const cmdArgs = restArgs.slice(cmdStart + 1);

  const child = spawnSync(cmd, cmdArgs, {
    cwd: process.cwd(),
    encoding: 'utf-8',
    env: { ...process.env, CI: process.env.CI || '1', NO_COLOR: '1' },
    maxBuffer: 32 * 1024 * 1024
  });

  const combinedRaw = [child.stdout || '', child.stderr || ''].filter(Boolean).join('\n');
  const stripped = combinedRaw.replace(/\x1B\[[0-9;]*[A-Za-z]/g, '');
  const redacted = redactSecrets(stripped);
  const allLines = redacted.split(/\r?\n/).filter((l) => l.length > 0);
  const totalLines = allLines.length;
  const fullTokens = estimateTokens(redacted);

  // Save full redacted log into 0700 dir with 0600 mode, purging >60m old logs
  const logDir = path.join(getKobeanHome(), 'logs');
  ensurePrivateDir(logDir);
  const now = Date.now();
  try {
    for (const f of fs.readdirSync(logDir)) {
      if (!f.endsWith('.log')) continue;
      const fp = path.join(logDir, f);
      const st = fs.statSync(fp);
      if (now - st.mtimeMs > 60 * 60 * 1000) fs.unlinkSync(fp);
    }
  } catch {}
  const hash8 = crypto.createHash('sha256').update(`${cmd}:${now}:${totalLines}`).digest('hex').slice(0, 8);
  const logPath = path.join(logDir, `${now}-${hash8}.log`);
  fs.writeFileSync(logPath, redacted + (redacted.endsWith('\n') ? '' : '\n'), { encoding: 'utf-8', mode: 0o600 });
  try { fs.chmodSync(logPath, 0o600); } catch {}

  let shownLines = allLines;
  let compressed = false;
  if (totalLines > maxLines) {
    compressed = true;
    const signalRe = /(FAIL|ERROR|AssertionError|TypeError|ReferenceError|SyntaxError|ERR_|TS\d+:|panic:|--- FAIL|[A-Za-z0-9_./-]+\.[A-Za-z0-9]+:\d+(?::\d+)?)/;
    const seen = new Set();
    const signal = [];
    for (const line of allLines) {
      if (signalRe.test(line) && !seen.has(line)) {
        seen.add(line);
        signal.push(line);
      }
    }
    const tail = allLines.slice(-5).filter((l) => !seen.has(l));
    const budgetForSignal = Math.max(1, maxLines - tail.length);
    shownLines = [...signal.slice(0, budgetForSignal), ...tail].slice(0, maxLines);
  }

  const outputBody = shownLines.join('\n');
  const shownTokens = estimateTokens(outputBody);
  const savedTokens = Math.max(0, fullTokens - shownTokens);
  const exitCode = child.status === null ? (child.error ? 1 : 0) : child.status;

  if (compressed) {
    appendTelemetryEvent({
      kind: 'exec_compress',
      repoHash: getRepoHash(process.cwd()),
      cmd: path.basename(cmd),
      totalLines,
      shownLines: shownLines.length,
      tokensSaved: savedTokens,
      exitCode
    });
  }

  if (asJson) {
    console.log(JSON.stringify({ exitCode, compressed, totalLines, shownLines: shownLines.length, tokensSaved: savedTokens, logPath, output: outputBody }, null, 2));
  } else {
    if (outputBody) console.log(outputBody);
    if (compressed) {
      console.log(`[kobean exec] exit=${exitCode} · ${totalLines} -> ${shownLines.length} lines (~${savedTokens}t saved) · full redacted log: ${logPath}`);
    }
  }
  process.exit(exitCode);
}

function readTelemetryEvents() {
  const tFile = path.join(getKobeanHome(), 'telemetry', 'events.jsonl');
  if (!fs.existsSync(tFile)) return [];
  return fs.readFileSync(tFile, 'utf-8')
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => {
      try { return JSON.parse(line); } catch { return null; }
    })
    .filter(Boolean);
}

function utilityScore(confidence, hits, createdAt) {
  const ts = Date.parse(createdAt || '') || Date.now();
  const ageDays = Math.max(0, (Date.now() - ts) / (1000 * 60 * 60 * 24));
  return Number((normalizeConfidence(confidence) * Math.log2(1 + (Number(hits) || 1)) * Math.exp(-ageDays / 90)).toFixed(4));
}

function classifyGraduationTarget(trigger, rule) {
  const text = `${trigger} ${rule}`.toLowerCase();
  if (/ignore|node_modules|dist\/|coverage|lockfile|\.log/.test(text)) return 'ignore-glob';
  if (/secret|token|injection|@latest|pipe|curl|eval|ssh/.test(text)) return 'shield-rule';
  if (/focus-visible|aria-|alt |outline-none|contrast|gradient/.test(text)) return 'ui-check';
  return 'exec-filter';
}

function computeEvolveCandidates(events) {
  const groups = new Map();
  for (const ev of events) {
    if (ev.kind !== 'memory_signal' || ev.repoLocalOnly || !ev.trigger || !ev.rule) continue;
    const key = ev.patternKey || `${ev.scope}::${ev.trigger.trim().toLowerCase()}`;
    if (!groups.has(key)) {
      groups.set(key, {
        patternKey: key,
        scope: ev.scope,
        trigger: ev.trigger,
        rule: ev.rule,
        repos: new Set(),
        hitsByRepo: new Map(),
        maxConfidence: 0,
        lastTs: ev.ts || new Date().toISOString()
      });
    }
    const g = groups.get(key);
    g.repos.add(ev.repoHash);
    const prevHits = g.hitsByRepo.get(ev.repoHash) || 0;
    g.hitsByRepo.set(ev.repoHash, Math.max(prevHits, Number(ev.hits) || 1));
    g.maxConfidence = Math.max(g.maxConfidence, normalizeConfidence(ev.confidence));
    if (ev.ts && ev.ts > g.lastTs) g.lastTs = ev.ts;
    g.rule = ev.rule;
  }

  const all = [];
  for (const g of groups.values()) {
    const totalHits = Array.from(g.hitsByRepo.values()).reduce((a, b) => a + b, 0);
    const distinctRepos = g.repos.size;
    const score = utilityScore(g.maxConfidence, totalHits, g.lastTs);
    all.push({
      patternKey: g.patternKey,
      scope: g.scope,
      trigger: g.trigger,
      rule: g.rule,
      distinctRepos,
      totalHits,
      maxConfidence: g.maxConfidence,
      lastTs: g.lastTs,
      score,
      graduationTarget: classifyGraduationTarget(g.trigger, g.rule)
    });
  }
  return all.sort((a, b) => b.score - a.score);
}

function runEvolve(restArgs) {
  const sub = restArgs[0] || 'status';
  const asJson = restArgs.includes('--json');
  const dryRun = restArgs.includes('--dry-run');
  const promoteAll = restArgs.includes('--all');
  let targetId = null;
  for (let i = 1; i < restArgs.length; i++) {
    if (restArgs[i] === '--id' && restArgs[i + 1]) targetId = restArgs[++i];
  }

  const events = readTelemetryEvents();
  const globalPath = path.join(getKobeanHome(), 'global-memory.yaml');
  const gmem = fs.existsSync(globalPath)
    ? parseMemoryYaml(globalPath)
    : { schema_version: 2, max_entries: 40, compaction_policy: 'zero-sum-utility-eviction', entries: [] };
  gmem.max_entries = 40;

  const allCandidates = computeEvolveCandidates(events);
  const stage2Eligible = allCandidates.filter((c) => c.distinctRepos >= 2 && c.maxConfidence >= 0.9);
  const stage3Eligible = allCandidates.filter((c) => c.distinctRepos >= 2 && c.totalHits >= 10);

  if (sub === 'status') {
    const repos = new Set(events.map((e) => e.repoHash).filter(Boolean));
    const tokensSaved = events.filter((e) => e.kind === 'exec_compress').reduce((a, e) => a + (Number(e.tokensSaved) || 0), 0);
    const out = {
      eventsCount: events.length,
      distinctRepos: repos.size,
      tokensSavedViaExec: tokensSaved,
      globalMemory: { count: gmem.entries.length, max: gmem.max_entries },
      stage2EligibleCount: stage2Eligible.length,
      stage3GraduationCount: stage3Eligible.length
    };
    if (asJson) console.log(JSON.stringify(out, null, 2));
    else {
      console.log(`==> KobeanSkills Federated Evolve Status`);
      console.log(`  Telemetry Events:     ${out.eventsCount} across ${out.distinctRepos} repo(s) (~${out.tokensSavedViaExec}t saved via exec)`);
      console.log(`  Global Memory:        ${out.globalMemory.count}/${out.globalMemory.max} entries (${globalPath})`);
      console.log(`  Stage 2 Eligible:     ${out.stage2EligibleCount} (>=2 repos, conf>=0.90)`);
      console.log(`  Stage 3 Graduation:   ${out.stage3GraduationCount} (>=2 repos, hits>=10)`);
    }
    return;
  }

  if (sub === 'propose') {
    if (asJson) console.log(JSON.stringify({ count: stage2Eligible.length, candidates: stage2Eligible }, null, 2));
    else {
      console.log(`==> Stage 2 Cross-Repo Proposals (${stage2Eligible.length})`);
      for (const c of stage2Eligible) {
        console.log(`  • ${c.patternKey} (${c.distinctRepos} repos, hits:${c.totalHits}, conf:${c.maxConfidence}, score:${c.score}) -> ${c.rule}`);
      }
    }
    return;
  }

  if (sub === 'promote') {
    const picked = targetId
      ? stage2Eligible.filter((c) => c.patternKey === targetId)
      : (promoteAll ? stage2Eligible : stage2Eligible.slice(0, 10));
    const promoted = [];
    const evicted = [];

    for (const c of picked) {
      const existing = gmem.entries.find((e) => `${e.scope}::${e.trigger.trim().toLowerCase()}` === c.patternKey);
      if (existing) {
        existing.hits = Math.max(Number(existing.hits) || 1, c.totalHits);
        existing.confidence = Math.max(normalizeConfidence(existing.confidence), c.maxConfidence);
        existing.rule = c.rule;
        promoted.push({ id: existing.id, action: 'updated', patternKey: c.patternKey });
        continue;
      }
      if (gmem.entries.length >= gmem.max_entries) {
        let worstIdx = 0;
        let worstScore = Infinity;
        for (let i = 0; i < gmem.entries.length; i++) {
          const s = utilityScore(gmem.entries[i].confidence, gmem.entries[i].hits, gmem.entries[i].created_at);
          if (s < worstScore) { worstScore = s; worstIdx = i; }
        }
        if (c.score <= worstScore) continue;
        evicted.push(gmem.entries[worstIdx].id);
        gmem.entries.splice(worstIdx, 1);
      }
      const maxNum = gmem.entries.reduce((acc, e) => {
        const m = String(e.id).match(/GMEM-(\d+)/);
        return m ? Math.max(acc, Number(m[1])) : acc;
      }, 0);
      const id = `GMEM-${String(maxNum + 1).padStart(3, '0')}`;
      gmem.entries.push({
        id,
        scope: c.scope,
        trigger: c.trigger,
        rule: c.rule,
        source: `evolve:${c.distinctRepos}-repos`,
        confidence: c.maxConfidence,
        hits: c.totalHits,
        created_at: new Date().toISOString().slice(0, 10)
      });
      promoted.push({ id, action: 'promoted', patternKey: c.patternKey });
    }

    if (!dryRun && promoted.length > 0) {
      ensurePrivateDir(getKobeanHome());
      fs.writeFileSync(globalPath, serializeMemoryYaml(gmem), { encoding: 'utf-8', mode: 0o600 });
    }
    const res = { dryRun, promoted, evicted, count: gmem.entries.length, max: gmem.max_entries };
    if (asJson) console.log(JSON.stringify(res, null, 2));
    else console.log(`[ok] Evolve promote: ${promoted.length} promoted/updated, ${evicted.length} evicted (${res.count}/${res.max}).`);
    return;
  }

  if (sub === 'graduate') {
    const proposals = stage3Eligible.map((c) => ({
      patternKey: c.patternKey,
      scope: c.scope,
      target: c.graduationTarget,
      distinctRepos: c.distinctRepos,
      totalHits: c.totalHits,
      rule: c.rule,
      recommendation: `Codify into kobean ${c.graduationTarget} and delete prose rule to drop prompt cost to 0 tokens.`
    }));
    if (asJson) console.log(JSON.stringify({ count: proposals.length, proposals }, null, 2));
    else {
      console.log(`==> Stage 3 Zero-Token Graduation Proposals (${proposals.length})`);
      for (const p of proposals) {
        console.log(`  • [${p.target}] ${p.patternKey} (${p.distinctRepos} repos, hits:${p.totalHits}) -> ${p.recommendation}`);
      }
    }
    return;
  }

  console.error(`[error] Unknown evolve subcommand: ${sub}. Use status, propose, promote, or graduate.`);
  process.exit(1);
}

// Router
switch (command) {
  case 'init':
    runInit(args.slice(1));
    break;
  case 'status':
    runStatus(args.slice(1));
    break;
  case 'budget':
    runBudget(args.slice(1));
    break;
  case 'harness':
    runHarness(args.slice(1));
    break;
  case 'hook':
    runHook(args.slice(1));
    break;
  case 'exec':
    runExec(args.slice(1));
    break;
  case 'evolve':
    runEvolve(args.slice(1));
    break;
  case 'shield':
    runShield(args.slice(1));
    break;
  case 'freeze':
    runFreeze(args.slice(1));
    break;
  case 'glossary':
    runGlossary(args.slice(1));
    break;
  case 'pr-receipt':
  case 'receipt':
    runPrReceipt(args.slice(1));
    break;
  case 'ui': {
    const subAction = args[1] || 'check';
    if (subAction === 'check' || subAction === 'verify') {
      runUiCheck(args.slice(2));
    } else {
      console.error(`[error] Unknown ui subcommand: ${subAction}`);
      console.log('Available ui actions: check');
      process.exit(1);
    }
    break;
  }
  case 'memory':
  case 'mem':
    runMemory(args.slice(1));
    break;
  case 'atlas': {
    const subAction = args[1] || 'check';
    const rest = args.slice(2);
    if (subAction === 'check' || subAction === 'verify') {
      runAtlasCheck(rest);
    } else if (subAction === 'status') {
      runAtlasStatus(rest);
    } else if (subAction === 'pr-check' || subAction === 'pr') {
      runAtlasPrCheck(rest);
    } else {
      console.error(`[error] Unknown atlas subcommand: ${subAction}`);
      console.log('Available atlas actions: check, status, pr-check');
      process.exit(1);
    }
    break;
  }
  case 'pr-template':
  case 'pr':
    runPrTemplate(args[1]);
    break;
  case 'docs':
  case 'doc':
    runDocs();
    break;
  case 'guide':
  case 'cheatsheet':
    runGuide();
    break;
  case 'skills':
  case 'skill':
    runSkills(args[1]);
    break;
  case 'roles':
  case 'role':
    if (args[1] === 'verify' || args[1] === 'check') {
      runRoleVerify(args.slice(2));
    } else if (args[1] === 'export') {
      runRolesExport(args.slice(2));
    } else {
      runRoles(args[1]);
    }
    break;
  case 'playbooks':
  case 'playbook':
    runPlaybooks(args[1]);
    break;
  case 'install':
  case 'setup':
    runInstall();
    break;
  case 'doctor':
  case 'check':
    runDoctor(args.slice(1));
    break;
  case 'mcp':
    const subAction = args[1] || 'list';
    if (subAction === 'list' || subAction === 'status') {
      runMcpList(args[2]);
    } else if (subAction === 'add') {
      runMcpAdd(args[2], args[3]);
    } else if (subAction === 'remove' || subAction === 'rm') {
      runMcpRemove(args[2], args[3]);
    } else if (subAction === 'sync') {
      const isGlobal = args.includes('--global');
      const target = args.find((a, i) => i > 1 && !a.startsWith('--'));
      runMcpSync(target, isGlobal);
    } else if (subAction === 'marketplace' || subAction === 'catalog' || subAction === 'market' || subAction === 'presets') {
      runMcpMarketplace(args[2]);
    } else if (subAction === 'search' || subAction === 'find') {
      runMcpSearch(args[2]);
    } else {
      console.error(`[error] Unknown mcp subcommand: ${subAction}`);
      console.log('Available mcp actions: list, marketplace, search, add, remove, sync');
      process.exit(1);
    }
    break;
  case 'help':
  case '--help':
  case '-h':
    showHelp(args[1]);
    break;
  default:
    console.error(`[error] Unknown command: ${command}`);
    showHelp();
    process.exit(1);
}
