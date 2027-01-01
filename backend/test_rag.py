
from app.knowledge.rag import ask_knowra

question = "What is machine learning?"

print("\nQUESTION:", question)
print("\nKNOWRA IS THINKING...\n")

result = ask_knowra(
    question=question,
    n_results=3,
)

print("=" * 60)
print("KNOWRA ANSWER")
print("=" * 60)

print(result["answer"])

print("\n" + "=" * 60)
print("SOURCE REFERENCES")
print("=" * 60)

for source in result["sources"]:
    print(
        f"File: {source['filename']} | "
        f"Page: {source['page_number']} | "
        f"Similarity: {source['similarity_score']}"
    )

print("\nRetrieved chunks:", result["retrieved_chunks"])

print("\nKNOWRA RAG TEST COMPLETED!")
