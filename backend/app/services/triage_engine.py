"""Rule-based triage scoring — mirrors frontend triageEngine.ts"""

from app.schemas import SymptomEntry, VitalSigns

HIGH_RISK = {
    "chest_pain",
    "breathing",
    "cardiac",
    "neurological",
    "bleeding",
    "allergic",
}


def score_vitals(vitals: VitalSigns) -> int:
    score = 0
    if vitals.systolic_bp > 180 or vitals.systolic_bp < 90:
        score += 8
    elif vitals.systolic_bp > 160 or vitals.systolic_bp < 100:
        score += 4
    if vitals.heart_rate > 130 or vitals.heart_rate < 50:
        score += 8
    elif vitals.heart_rate > 110 or vitals.heart_rate < 60:
        score += 4
    if vitals.respiratory_rate > 30 or vitals.respiratory_rate < 10:
        score += 6
    elif vitals.respiratory_rate > 24 or vitals.respiratory_rate < 12:
        score += 3
    if vitals.temperature > 40 or vitals.temperature < 35:
        score += 6
    elif vitals.temperature > 38.5 or vitals.temperature < 36:
        score += 3
    if vitals.oxygen_saturation < 88:
        score += 8
    elif vitals.oxygen_saturation < 92:
        score += 5
    elif vitals.oxygen_saturation < 95:
        score += 2
    if vitals.pain_level >= 9:
        score += 4
    elif vitals.pain_level >= 7:
        score += 3
    elif vitals.pain_level >= 5:
        score += 2
    return min(score, 40)


def score_symptoms(symptoms: list[SymptomEntry]) -> int:
    if not symptoms:
        return 0
    score = 0
    for symptom in symptoms:
        score += symptom.severity * 2
        if symptom.category in HIGH_RISK:
            score += 6 if symptom.severity >= 4 else 3
        if symptom.duration_minutes < 60 and symptom.severity >= 3:
            score += 3
    return min(score, 40)


def score_context(symptoms: list[SymptomEntry], vitals: VitalSigns) -> int:
    score = 0
    high_sev = sum(1 for s in symptoms if s.severity >= 4)
    if high_sev >= 3:
        score += 8
    elif high_sev >= 2:
        score += 5
    elif high_sev >= 1:
        score += 2
    has_breathing = any(s.category == "breathing" for s in symptoms)
    has_cardiac = any(s.category in ("cardiac", "chest_pain") for s in symptoms)
    if has_breathing and has_cardiac:
        score += 6
    if vitals.oxygen_saturation < 92 and has_breathing:
        score += 6
    return min(score, 20)


def compute_triage_score(vitals: VitalSigns, symptoms: list[SymptomEntry]) -> int:
    return min(score_vitals(vitals) + score_symptoms(symptoms) + score_context(symptoms, vitals), 100)


def score_to_priority(score: int) -> str:
    if score >= 75:
        return "critical"
    if score >= 50:
        return "high"
    if score >= 25:
        return "medium"
    return "low"


def estimate_wait_minutes(priority: str, queue_length: int) -> int:
    base = {"critical": 0, "high": 10, "medium": 25, "low": 45}
    return base.get(priority, 25) + queue_length * 3
