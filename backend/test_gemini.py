
from app.knowledge.llm import generate_answer

prompt = """
You are KNOWRA, an educational AI tutor.

Explain what Machine Learning is in simple language.
Use one real-world example.
Keep your answer under 100 words.
"""

print("Sending request to Gemini...\n")

answer = generate_answer(prompt)

print("GEMINI RESPONSE:")
print(answer)

assert isinstance(answer, str)
assert len(answer) > 0

print("\nGEMINI API TEST PASSED!")
