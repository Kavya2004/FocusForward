def engagement_score(v):
    score = (
        0.25 * v.typing +
        0.20 * (1 - v.idle) +
        0.20 * v.gaze +
        0.15 * (1 - v.errors) +
        0.20 * v.head
    )
    return round(score * 100, 2)
