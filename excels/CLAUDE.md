# excels/
> L2 | 父级: ../CLAUDE.md

策划配置的 Excel 源表。这里是唯一人工编辑入口；游戏运行时不直接读 `.xlsx`，后续导出为
`src/assets/datatables/json/` 再被代码消费。

成员清单
- `.gitkeep`: 目录占位；实际配置表为 `.xlsx`。

规则
- 只放策划源表；生成物放 `src/assets/datatables/json/`，不要回写本目录。
- 表头与字段命名一旦被导出管线消费就是接口，改名前先确认没有代码依赖。
- 导出脚本与文件命名规则待补充；规则落地前不要自行发明导出格式。

[PROTOCOL]: 变更时更新此头部，然后检查 CLAUDE.md
