# U.S. Cost-of-Living APIs & Public Data Sources

This document is a reference list of free or publicly accessible U.S. government APIs and datasets that can potentially be used to obtain cost-of-living, income, spending, housing, transportation, food, utility, and other economic data.

---

# 1. Bureau of Economic Analysis (BEA)

## Regional Price Parities (RPP)

### What it does

Measures the relative price level of goods and services in different geographic areas compared with the U.S. national average.

The national average is represented by an index of **100**.

Examples:

- 100 = U.S. average
- 110 = approximately 10% higher than U.S. average
- 90 = approximately 10% lower than U.S. average

### Categories

BEA RPP provides categories including:

- All Items
- Goods
- Housing
- Utilities
- Other Services

### Example

Tallahassee:

| Category | RPP |
|---|---:|
| All Items | 93.919 |
| Goods | 96.240 |
| Housing | 78.528 |
| Utilities | 87.471 |
| Other Services | 98.864 |

### Important limitation

RPP is an **index**, not a dollar amount.

For example:

```text
Housing RPP = 78.528