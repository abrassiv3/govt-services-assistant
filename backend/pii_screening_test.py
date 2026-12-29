from pii_guard import get_pii_guard

guard = get_pii_guard()
session = guard.new_session()

sample = (
    "My name is Wanjiku Kamau, KRA PIN A012345678Z, ID 34567890, "
    "email wanjiku@example.com, phone 0112345678. "
    "How do I pay using Paybill 222222 and get a CR12?"
)

masked = session.mask(sample)
print("SENT TO LLM  :", masked.text)
print("MASKED COUNTS:", masked.counts)

fake_llm = (
    f"Hello [PERSON_1], check your [PIN_1] on iTax or send inquiries from "
    f"[EMAIL_ADDRESS_1]. Paybill 222222 and CR12 are unaffected."
)
print("RESTORED     :", session.restore(fake_llm))
