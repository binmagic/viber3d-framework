# .claude/

> L2 | 父级: ../CLAUDE.md

Claude Code 的项目级工作流层。原则：CLAUDE.md 只放“读代码得不到”的信息；局部约束按路径进
rules；有副作用的流程进 skills；需要独立视角的评审交给只读 subagent；零例外的规则交给
settings.json 里的 hook 和 deny 规则，而不是靠模型记住。

成员清单

- `settings.json`: 仓库级强制门。`Stop` 跑 `npm run typecheck`；deny 读取 `.env*`。
- `rules/ecs-systems.md`: Koota 系统顺序、相态门控、trait 归属、常量来源（paths: frameloop / systems / traits / actions / world / config）。
- `rules/input-phases.md`: pointer-lock 相态机、ESC 唯一所有权、灵敏度持久化（paths: pointer-lock / settings / poll-input / apply-input）。
- `rules/hud-dom.md`: Canvas 外 DOM HUD、Tailwind token、pointer-events 层级、10Hz 遥测桥（paths: components/ui / loading-overlay / styles.css）。
- `rules/electron.md`: app:// 协议、MIME/CSP 同步、打包产物与未签名说明（paths: electron/** / electron-builder.yml）。
- `references/verification.md`: 分层验证命令、运行态检查、Electron CDP 配方、焦点/节流与合成 Pointer Lock 的坑。
- `references/architecture.md`: 每帧数据流、相态与输入、trait 图、HUD 遥测桥、新增系统的判断顺序。
- `references/release.md`: macOS/Windows 打包、产物位置、签名状态、发布禁令。
- `skills/verify/SKILL.md`: 全量验证门（lint → typecheck → build），模型可自动调用。
- `skills/flight-feel/SKILL.md`: `src/config.ts` / `src/settings.ts` 的手感调参流程，按 paths 激活。
- `skills/release/SKILL.md`: 打包流程，`disable-model-invocation`，只能由用户 `/release` 触发。
- `agents/reviewer.md`: 只读评审（Read/Grep/Glob），对照 spec 报正确性缺口，跳过风格。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
