# Knowledge base for the assistant

Each file is a short set of notes **in our own words** about one source. The top of the file
gives the title, the source and a link to the original. The assistant shows these as references.

| File | Source |
| --- | --- |
| `weather_study_washington.md` | Gebhart and Noland (2014), from the abstract |
| `weather_thresholds_washington.md` | Liu et al. (2025) |
| `seattle_members_and_visitors.md` | Ding (2016), from the abstract |
| `bikeshare_planning_guide.md` | ITDP Bikeshare Planning Guide |
| `bikeshare_and_transit.md` | National Academies (2018), TCRP Synthesis 132, chapter 2 |
| `rebalancing_washington.md` | CSCE 2022 paper, arXiv 2204.07875 |
| `dataset_documentation.md` | UCI Machine Learning Repository |

The assistant also reads `data/CLEANING.md` and `ml/MODEL.md`, and a page of dataset facts that
`backend/rag.py` calculates from the cleaned data when the server starts.

To add a document, copy the format of an existing file and restart the backend.
