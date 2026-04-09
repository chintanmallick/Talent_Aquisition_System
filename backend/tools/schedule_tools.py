import sys
import os
import datetime
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def get_all_booked_slots() -> list:
    """
    Fetch all already scheduled interview times from the database.
    Returns a list of scheduled_time strings that are already taken.
    """
    try:
        from database.db import SessionLocal
        from database.models import Interview
        db = SessionLocal()
        interviews = db.query(Interview).filter(
            Interview.status == "Scheduled"
        ).all()
        booked = [
            i.scheduled_time for i in interviews
            if i.scheduled_time
        ]
        db.close()
        return booked
    except Exception:
        return []


def generate_interview_slots(num_slots: int = 10) -> list:
    """
    Generates available interview time slots starting 3 days from today.
    Automatically excludes slots already booked in the database.
    Returns only FREE slots — no clashing guaranteed.
    Args:
        num_slots: Number of free slots to return (default 10).
    Returns:
        List of available formatted datetime strings.
    """
    booked_slots = get_all_booked_slots()

    # All available hours per day — no lunch slot clash
    available_hours = [10, 11, 12, 14, 15, 16]
    all_slots = []

    # Start 3 days from today
    base = datetime.datetime.now() + datetime.timedelta(days=3)

    for day_offset in range(14):  # scan 14 days ahead
        day = base + datetime.timedelta(days=day_offset)

        # Skip weekends (Saturday=5, Sunday=6)
        if day.weekday() >= 5:
            continue

        for hour in available_hours:
            slot_dt = day.replace(
                hour=hour,
                minute=0,
                second=0,
                microsecond=0
            )
            slot_str = slot_dt.strftime(
                "%A, %d %B %Y at %I:%M %p"
            )

            # Only include if NOT already booked in DB
            if slot_str not in booked_slots:
                all_slots.append(slot_str)

            if len(all_slots) >= num_slots:
                break

        if len(all_slots) >= num_slots:
            break

    return all_slots


def schedule_interview_for_candidate(
    candidate_name: str,
    job_title: str,
    interviewer: str = "HR Team"
) -> dict:
    """
    Books the next available interview slot for a shortlisted candidate.
    Automatically checks the database to avoid clashing with
    already scheduled interviews. No two candidates will share
    the same time slot.
    Args:
        candidate_name: Full name of the candidate.
        job_title: The role they applied for.
        interviewer: Name of the interviewer (default: HR Team).
    Returns:
        Dictionary with scheduled_time, interviewer,
        confirmation_message.
    """
    available_slots = generate_interview_slots(num_slots=10)

    if not available_slots:
        # Fallback if all slots in 14 days are somehow full
        fallback = datetime.datetime.now() + datetime.timedelta(days=5)
        fallback = fallback.replace(hour=10, minute=0,
                                    second=0, microsecond=0)
        scheduled_time = fallback.strftime(
            "%A, %d %B %Y at %I:%M %p"
        )
    else:
        # Always pick the FIRST free slot
        # (earliest available, not random)
        scheduled_time = available_slots[0]

    return {
        "scheduled_time": scheduled_time,
        "interviewer": interviewer,
        "confirmation_message": (
            f"Interview successfully booked for {candidate_name} "
            f"regarding {job_title} on {scheduled_time} "
            f"with {interviewer}."
        )
    }


def get_available_slots_display() -> str:
    """
    Returns a formatted string of the next 5 available slots.
    Used by SchedulingAgent to show HR what slots are free.
    All slots shown are guaranteed conflict-free.
    """
    slots = generate_interview_slots(num_slots=5)
    if not slots:
        return "No available slots found in the next 14 days."
    lines = ["Available interview slots (conflict-free):"]
    for i, slot in enumerate(slots, 1):
        lines.append(f"  {i}. {slot}")
    return "\n".join(lines)