from app.knowledge.hashing import calculate_document_hash

pdf_content = b"This is a sample PDF content."

hash_1 = calculate_document_hash(pdf_content)
hash_2 = calculate_document_hash(pdf_content)

print("Hash 1:", hash_1)
print("Hash 2:", hash_2)
print("Hashes match:", hash_1 == hash_2)

assert hash_1 == hash_2