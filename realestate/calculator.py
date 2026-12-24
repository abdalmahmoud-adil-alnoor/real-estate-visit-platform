"""Mortgage, rent and yield calculators. Developer: Abdalmahmoud Adil Alnoor Suliman."""

def mortgage(price, down_payment=0, annual_rate=4.5, years=25):
    price, down_payment = float(price), float(down_payment)
    if price <= 0 or down_payment < 0 or down_payment >= price:
        raise ValueError("Down payment must be smaller than the property price")
    if not 1 <= int(years) <= 35:
        raise ValueError("Term must be between 1 and 35 years")
    if not 0 <= float(annual_rate) <= 20:
        raise ValueError("Rate must be between 0 and 20 percent")
    principal = price - down_payment
    months = int(years) * 12
    monthly_rate = float(annual_rate) / 100 / 12
    if monthly_rate == 0:
        monthly = principal / months
    else:
        monthly = principal * monthly_rate / (1 - (1 + monthly_rate) ** -months)
    total = monthly * months
    return {
        "price": round(price, 2), "down_payment": round(down_payment, 2),
        "principal": round(principal, 2), "monthly_payment": round(monthly, 2),
        "total_paid": round(total + down_payment, 2),
        "total_interest": round(total - principal, 2),
        "months": months, "annual_rate": float(annual_rate), "years": int(years),
        "currency": "SAR",
    }

def rent_affordability(monthly_income, monthly_rent):
    income, rent = float(monthly_income), float(monthly_rent)
    if income <= 0 or rent < 0:
        raise ValueError("Income must be positive")
    ratio = rent / income * 100
    verdict = "comfortable" if ratio <= 30 else "stretch" if ratio <= 40 else "high"
    return {"monthly_income": income, "monthly_rent": rent, "rent_ratio_percent": round(ratio, 1),
            "recommended_max_rent": round(income * 0.30, 2), "verdict": verdict, "currency": "SAR"}

def rental_yield(price, annual_rent, annual_costs=0):
    price, rent, costs = float(price), float(annual_rent), float(annual_costs)
    if price <= 0:
        raise ValueError("Price must be positive")
    return {"gross_yield_percent": round(rent / price * 100, 2),
            "net_yield_percent": round((rent - costs) / price * 100, 2),
            "payback_years": round(price / rent, 1) if rent else None, "currency": "SAR"}
