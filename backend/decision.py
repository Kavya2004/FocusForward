def decide(score):
    if score > 75:
        return "text"
    elif score > 40:
        return "hint"
    else:
        return "game"
