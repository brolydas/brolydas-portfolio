import type {Mode} from "./site";
export type Project={id:string;title:string;kind:string;description:string;image?:string;detail?:string;url?:string;linkLabel?:string;color:string;diagram?:string[];problem:string;approach:string;tools:string};
export const projects:Record<Mode,Project[]>={
  "design": [
    {
      "id": "pepper",
      "title": "Pepper Club",
      "kind": "UI/UX / Commerce",
      "description": "A small-batch hot sauce shop where flavour, heat and fermentation lead the shopping experience.",
      "image": "/project_assets/pepper_club_hero.png",
      "detail": "/project_assets/pepper_club_detail.png",
      "url": "/pepper-club.html",
      "linkLabel": "Visit the storefront",
      "color": "#bd5a38",
      "problem": "Help people choose a sauce without being able to taste it.",
      "approach": "Flavour descriptions and a Scoville dial give the product a sensory language, while the basket keeps purchase feedback close to the action.",
      "tools": "Product design / Interaction / JavaScript"
    },
    {
      "id": "scroll",
      "title": "UXCraft",
      "kind": "UI/UX / Motion / Creative tools",
      "description": "An interactive design workspace combining a cinematic particle homepage, live design references, scroll experiments, motion templates and creative tools.",
      "image": "/project_assets/uxcraft_layers.jpg",
      "detail": "/project_assets/uxcraft_home.jpg",
      "url": "/ui-ux-lab.html",
      "linkLabel": "Open the lab",
      "color": "#a5bf57",
      "problem": "Make design exploration and interaction studies accessible in a single workspace.",
      "approach": "A scroll-driven 3D homepage connects a searchable template library, Scroll Lab, Motion Lab and Creative Studio, with editable examples, local generators and exportable prototypes.",
      "tools": "Motion / Canvas / SVG / JavaScript"
    },
    {
      "id": "zoo",
      "title": "UXCraft Templates",
      "kind": "Design systems / Typography / Motion",
      "description": "A searchable reference library for styles, typography, colour, charts, layouts and UX, with animated previews and motion recipes.",
      "image": "/assets/ui-ux-lab-cover.svg",
      "detail": "/assets/ui-ux-lab-cover.svg",
      "url": "/ui-ux-lab.html#library",
      "linkLabel": "Explore templates",
      "color": "#9da777",
      "problem": "Make design choices easier to compare, test and reuse.",
      "approach": "Live font previews, colour tokens, searchable source guidance and original motion templates connect design decisions to working examples.",
      "tools": "JavaScript / UI systems / Motion"
    },
    {
      "id": "games",
      "title": "Tiny Games for Moods",
      "kind": "Interactive play",
      "description": "Short browser games designed around a mood, with small actions and immediate feedback.",
      "image": "/project_assets/tiny_games_hero.png",
      "detail": "/project_assets/tiny_games_detail.png",
      "url": "/tiny-games-for-moods.html",
      "linkLabel": "Play the collection",
      "color": "#b48b77",
      "problem": "Make a brief interactive break feel complete.",
      "approach": "Compact game loops and deliberate feedback create a small experience with a beginning and an end.",
      "tools": "Canvas / Game interaction / Web Audio"
    }
  ],
  "intelligence": [
    {
      "id": "rag",
      "title": "Knowledge, retrieved.",
      "kind": "Multi-agent RAG",
      "description": "A planner, retriever and synthesizer work together to turn documents into grounded answers.",
      "color": "#527f97",
      "diagram": [
        "Question",
        "Plan",
        "Retrieve",
        "Rerank",
        "Synthesize"
      ],
      "problem": "Retrieve useful evidence before asking a language model to answer.",
      "approach": "LangGraph orchestration combines dense and BM25 retrieval, cross-encoder reranking, reflection loops and RAGAS evaluation. FastAPI, Redis and Docker support the serving layer.",
      "tools": "LangGraph / ChromaDB / FastAPI / RAGAS"
    },
    {
      "id": "llmops",
      "title": "Models in motion.",
      "kind": "LLMOps / Infrastructure",
      "description": "An event-driven pipeline connects inference monitoring, drift signals and model fine-tuning.",
      "color": "#6d8d89",
      "diagram": [
        "Inference",
        "Kafka",
        "Drift",
        "Fine-tune",
        "Evaluate"
      ],
      "problem": "Keep model evaluation connected to the system that serves it.",
      "approach": "Kafka and PySpark process inference logs. Drift metrics feed remediation workflows, with LoRA jobs on SageMaker and experiment tracking in MLflow.",
      "tools": "Kafka / AWS SageMaker / MLflow / Prometheus"
    },
    {
      "id": "research",
      "title": "From papers to context.",
      "kind": "Research agents / MCP",
      "description": "An agent brings paper retrieval, document parsing and literature synthesis into one workflow.",
      "color": "#9a9b84",
      "diagram": [
        "Question",
        "ArXiv",
        "Parse",
        "Index",
        "Synthesis"
      ],
      "url": "https://huggingface.co/brolydas",
      "linkLabel": "Browse Hugging Face projects",
      "problem": "Connect literature discovery with the evidence used in a review.",
      "approach": "A LangGraph agent uses ArXiv, PubMed and PDF tools, with MCP integrations and a LlamaIndex / Elasticsearch retrieval layer.",
      "tools": "LangGraph / LlamaIndex / MCP / Streamlit"
    },
    {
      "id": "semantic",
      "title": "Search by meaning.",
      "kind": "NLP / Neural retrieval",
      "description": "A bi-encoder maps related questions into a shared vector space for semantic search.",
      "color": "#6e9eab",
      "diagram": [
        "Query",
        "Encode",
        "Normalize",
        "FAISS",
        "Matches"
      ],
      "url": "https://github.com/brolydas/Transformer-Based-Semantic-Retrieval-System",
      "linkLabel": "View source code",
      "problem": "Find related text when the wording differs.",
      "approach": "Sentence Transformers trained on Quora Question Pairs produce embeddings. FAISS indexes normalized vectors for similarity search, exposed through a Gradio interface.",
      "tools": "PyTorch / Sentence Transformers / FAISS / Gradio"
    },
    {
      "id": "vision",
      "title": "Patterns in tissue.",
      "kind": "Computer vision / Research",
      "description": "A histopathology image-classification study using transfer learning and mixed-precision training.",
      "color": "#b28d85",
      "diagram": [
        "Image",
        "Augment",
        "EfficientNet",
        "Classify",
        "Validate"
      ],
      "url": "https://github.com/brolydas/High-Performance-CNN",
      "linkLabel": "View source code",
      "problem": "Study a practical image-classification pipeline for lung and colon histopathology datasets.",
      "approach": "EfficientNet-B0 transfer learning, label smoothing and automatic mixed precision combine with asynchronous data loading. This is a research project, not a clinical diagnostic service.",
      "tools": "PyTorch / Torchvision / CUDA / EfficientNet"
    },
    {
      "id": "multimodal",
      "title": "Words find images.",
      "kind": "Multimodal search",
      "description": "CLIP connects text and imagery in a shared embedding space, with FAISS handling retrieval.",
      "color": "#8492a5",
      "diagram": [
        "Text",
        "CLIP",
        "Vector",
        "FAISS",
        "Images"
      ],
      "url": "https://github.com/brolydas/Multimodal-Search-Engine",
      "linkLabel": "View source code",
      "problem": "Search an image collection using a natural-language description.",
      "approach": "CLIP ViT-B/32 embeds text and images. Normalized vectors are indexed with FAISS and presented in a Streamlit search interface.",
      "tools": "CLIP / PyTorch / FAISS / Streamlit"
    },
    {
      "id": "sudoku",
      "title": "A puzzle, seen.",
      "kind": "Computer vision / Augmented reality",
      "description": "A camera pipeline reads a paper Sudoku, solves the grid and projects the answer back into the frame.",
      "color": "#c0ae8e",
      "diagram": [
        "Camera",
        "Find grid",
        "Read digits",
        "Solve",
        "Project"
      ],
      "url": "https://github.com/brolydas/AR-Sudoku-Solver",
      "linkLabel": "View source code",
      "problem": "Connect a physical puzzle to an interactive digital solver.",
      "approach": "OpenCV locates and rectifies the grid, a custom CNN recognizes digits, and backtracking solves the puzzle before perspective reprojection.",
      "tools": "OpenCV / TensorFlow / Flask / NumPy"
    }
  ]
};
