
from app.knowledge.retrieval import retrieve_relevant_chunks

question = "How do computers learn from experience?"

results = retrieve_relevant_chunks(
    question=question,
    n_results=3,
)

print("\nQUESTION:", question)
print("\nRETRIEVED CHUNKS:")

for index, chunk in enumerate(results, start=1):
    print(f"\n--- Result {index} ---")
    print("Filename:", chunk["metadata"]["filename"])
    print("Page:", chunk["metadata"]["page_number"])
    print("Similarity:", chunk["similarity_score"])
    print("Text:", chunk["text"])

print("\nTotal retrieved chunks:", len(results))
