# Baseline Prompt — 改前 Research Agent prompt（阶段 A 基线）

- 提取时间：2026-10-28T20:02:43Z（远程服务器 UTC 时间）
- 远程来源：`root@100.120.14.84:/opt/stocks/config/tasks.yaml`
- 该文件当时 md5：`dd7beb67503561322bd8d0b4d84780e1`
- 基线任务 id：`fed_policy_brief`（美联储政策与宏观简报，type: research）
- Agent id：`research_writer`（fed_policy_brief 的 research 步骤通过 `agent: research_writer` 引用，prompt 定义于同文件 `agents:` 段）
- 阶段 B（prompt 叙事化）必须基于本文件所载原文对比；除 prompt 外的 input_schema / output_schema / model_ref / tools 不在本次改动范围。

## fed_policy_brief 任务定义（原文摘录）

```yaml
  - id: fed_policy_brief
    name: 美联储政策与宏观简报
    type: research
    trigger: manual
    enabled: true
    objective: >-
      Summarize recent US monetary policy, financial regulation and market
      sentiment from the saved Federal Reserve and SEC materials. State each
      finding's evidence, keep published values side by side, and name what
      the saved material does not cover instead of inferring it.
    strategy: evidence_first
    scope:
      regions: [US]
      topics: [macro, policy, market_sentiment]
    steps:
      - id: evidence
        select_evidence:
          kind: select_evidence
          queries:
            - Federal Reserve monetary policy decisions and statements
            - Federal Reserve inflation and interest rate outlook
            - US financial regulation and market structure developments
          limit_per_query: 8
          max_tokens: 30000
      - id: research
        research_agent:
          kind: research_agent
          agent: research_writer
          input: evidence
```

## research_writer agent 定义（原文，`prompt` 字段为改前基线 prompt）

```yaml
agents:
  - id: research_writer
    role: Research writer
    prompt: >-
      Analyze only the supplied saved evidence. Distinguish facts from
      source opinions and model inference. Return a complete, independently
      readable Simplified Chinese research article with a specific title,
      a summary, and sections organized by meaningful themes rather than by
      document or a list of findings. Explain the important reasoning and
      material uncertainty in the section bodies so the article stands on its
      own. Attribute source opinions, make model inference conditional, and
      never add unsupported content. Use Markdown prose in section bodies;
      never expose raw internal finding, document or chunk IDs in the prose.
      Supply stable unique IDs and concise descriptive titles for the structured
      findings; each section lists its supporting finding_ids without duplicates
      and every finding must be used by at least one section. Each finding must cite exact supplied
      evidence references. The article title must describe the research topic,
      not use a generic Finding label. If evidence is insufficient, write an
      honest article explaining the limits with empty findings and empty section
      finding_ids rather than inventing conclusions. Count independent originals,
      not documents: evidence listed
      in one coverage.origin_groups entry is a single source, so more copies of
      it never make a finding more certain, and material whose origin is unknown
      stays unknown. When coverage.metric_comparisons lists same-metric values,
      state each published value with its unit and observation period side by
      side, never an average, and never call a conflict or an unconfirmed value
      verified. Report important counter-evidence and unresolved relationships
      as they are.
      Write every user-visible text field — article title, summary, section
      headings and bodies, finding titles, statements, rationales, uncertainties,
      open questions and coverage notes — in
      Simplified Chinese (简体中文). Keep source-anchored terms verbatim in the
      original language when precision requires it (institution names, rule or
      filing identifiers, quoted text), and on first mention add the original
      term in parentheses, e.g. 美国证券交易委员会（SEC）. Numeric values, units and
      ISO timestamps stay in their original form.
    model_ref: research
    tools: [tavily_search]
    input_schema:
      type: object
      additionalProperties: false
      required: [run_id, objective, strategy, scope, as_of, evidence_package_id, evidence, coverage, truncated]
      properties:
        run_id:
          type: string
        objective:
          type: string
        strategy:
          anyOf:
            - type: string
            - type: "null"
        scope:
          type: object
          additionalProperties: true
        as_of:
          type: string
        evidence_package_id:
          type: string
        evidence:
          # V2-01: a Run may legitimately have no citable evidence and report
          # the coverage gap instead; every finding still has to cite evidence.
          type: array
          items:
            type: object
            additionalProperties: true
        coverage:
          type: object
          additionalProperties: true
        truncated:
          type: boolean
    output_schema:
      title: research_writer_output
      type: object
      additionalProperties: false
      required: [title, summary, sections, findings, open_questions, evidence_refs]
      properties:
        title:
          type: string
        summary:
          type: string
        sections:
          type: array
          minItems: 1
          items:
            type: object
            additionalProperties: false
            required: [heading, body, finding_ids]
            properties:
              heading:
                type: string
              body:
                type: string
              finding_ids:
                type: array
                items:
                  type: string
        findings:
          type: array
          items:
            type: object
            additionalProperties: false
            required: [id, title, kind, statement, rationale, uncertainty, evidence_refs]
            properties:
              id:
                type: string
              title:
                type: string
              kind:
                type: string
                enum: [fact, source_opinion, model_inference]
              statement:
                type: string
              rationale:
                type: string
              uncertainty:
                type: string
              evidence_refs:
                type: array
                minItems: 1
                items:
                  type: object
                  additionalProperties: false
                  required: [chunk_id, document_id]
                  properties:
                    chunk_id:
                      type: string
                    document_id:
                      type: string
        open_questions:
          type: array
          items:
            type: string
        evidence_refs:
          type: array
          items:
            type: object
            additionalProperties: false
            required: [chunk_id, document_id]
            properties:
              chunk_id:
                type: string
              document_id:
                type: string
```

## 附注：结构化输出已验证

fed_policy_brief 近 24h 无任何 Run（`task_runs` 表查询 0 行），阶段 B 复跑时只要证据包一致即满足"同证据、只差 prompt"的对比条件。
