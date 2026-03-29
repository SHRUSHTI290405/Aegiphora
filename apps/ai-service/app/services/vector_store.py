import os
from typing import List


class VectorAdapter:
    def __init__(self) -> None:
        self.provider = os.getenv("VECTOR_PROVIDER", "weaviate").lower()

    def search_context(self, prompt: str) -> List[str]:
        base_context = [
            "Identity anomalies indicate impossible travel with likely token replay.",
            "Endpoint telemetry shows suspicious PowerShell execution launched from an Office child process.",
            "Network communications indicate anomalous SMB traversal toward build infrastructure.",
            "Recommended containment includes endpoint isolation, account disablement, and a guided hunt."
        ]
        if self.provider == "pinecone":
            return base_context + ["Pinecone adapter configured for incident memory retrieval."]
        return base_context + ["Weaviate adapter configured for security graph enrichment."]


vector_adapter = VectorAdapter()
