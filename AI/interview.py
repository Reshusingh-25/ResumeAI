import os
import requests
import json

# Offline database of interview questions
ROLE_QUESTIONS = {
    "Java Developer": [
        "Explain OOP principles and how they are implemented in Java.",
        "What is the difference between HashMap and ConcurrentHashMap in Java? How do they work under the hood?",
        "How do you handle concurrency and multithreading in Java? Explain the purpose of ThreadPoolExecutor.",
        "What are the major new features introduced in Java 17 and Java 21? Focus on Virtual Threads and Records.",
        "How does Spring Boot's Dependency Injection and IOC container work under the hood?"
    ],
    "AI/ML Engineer": [
        "What is the difference between supervised and unsupervised learning? Explain with examples of algorithms.",
        "Explain how gradient descent works. What are exploding and vanishing gradient problems in deep learning?",
        "Explain the core architecture of a Transformer model. What is the role of the Self-Attention mechanism?",
        "What is overfitting in machine learning? What specific regularization techniques do you use to prevent it?",
        "How would you evaluate the performance of a classification model? Compare precision, recall, and F1-score."
    ],
    "Web Developer": [
        "Explain the difference between server-side rendering (SSR) and client-side rendering (CSR). What are their pros/cons?",
        "How does the virtual DOM work in React, and what is the Reconciliation process?",
        "What is CORS (Cross-Origin Resource Sharing)? How do you resolve CORS errors in a web application?",
        "Explain the differences between localStorage, sessionStorage, and cookies. When would you use which?",
        "What are the benefits of CSS Flexbox vs. CSS Grid? In what scenarios do you prefer one over the other?"
    ]
}

# Heuristic scoring keyword databases for offline grading
KEYWORD_DATABASES = {
    # Java
    "Explain OOP principles and how they are implemented in Java.": [
        "encapsulation", "inheritance", "polymorphism", "abstraction", "class", "object", "interface", "extends", "implements", "override", "overload", "private", "public", "protected"
    ],
    "What is the difference between HashMap and ConcurrentHashMap in Java? How do they work under the hood?": [
        "thread-safe", "thread safe", "concurrency", "lock", "segment", "bucket", "synchronized", "hashtable", "hashmap", "concurrenthashmap", "node", "reentrantlock", "read", "write", "performance"
    ],
    "How do you handle concurrency and multithreading in Java? Explain the purpose of ThreadPoolExecutor.": [
        "executor", "threadpool", "thread pool", "runnable", "callable", "future", "synchronized", "lock", "volatile", "semaphore", "blockingqueue", "queue", "corepoolsize", "maxpoolsize"
    ],
    "What are the major new features introduced in Java 17 and Java 21? Focus on Virtual Threads and Records.": [
        "virtual threads", "virtual thread", "records", "record", "pattern matching", "sealed class", "switch expression", "loom", "project loom", "platform thread", "carrier thread"
    ],
    "How does Spring Boot's Dependency Injection and IOC container work under the hood?": [
        "dependency injection", "inversion of control", "ioc", "beans", "bean", "applicationcontext", "autowired", "component", "service", "repository", "singleton", "prototype", "container"
    ],
    
    # AI/ML
    "What is the difference between supervised and unsupervised learning? Explain with examples of algorithms.": [
        "labeled", "unlabeled", "regression", "classification", "clustering", "kmeans", "knn", "linear regression", "random forest", "pca", "labels", "dataset"
    ],
    "Explain how gradient descent works. What are exploding and vanishing gradient problems in deep learning?": [
        "gradient", "derivative", "learning rate", "loss function", "backpropagation", "vanishing", "exploding", "activation function", "weights", "lstm", "relu", "sigmoid"
    ],
    "Explain the core architecture of a Transformer model. What is the role of the Self-Attention mechanism?": [
        "transformer", "attention", "self-attention", "query", "key", "value", "encoder", "decoder", "positional encoding", "multi-head", "feed forward"
    ],
    "What is overfitting in machine learning? What specific regularization techniques do you use to prevent it?": [
        "overfitting", "overfit", "dropout", "regularization", "l1", "l2", "lasso", "ridge", "validation", "early stopping", "noise", "training data", "test data"
    ],
    "How would you evaluate the performance of a classification model? Compare precision, recall, and F1-score.": [
        "precision", "recall", "f1-score", "f1 score", "accuracy", "confusion matrix", "true positive", "false positive", "true negative", "false negative"
    ],
    
    # Web Dev
    "Explain the difference between server-side rendering (SSR) and client-side rendering (CSR). What are their pros/cons?": [
        "server-side", "client-side", "ssr", "csr", "seo", "load time", "html", "javascript", "next.js", "react", "hydrated", "performance"
    ],
    "How does the virtual DOM work in React, and what is the Reconciliation process?": [
        "virtual dom", "reconciliation", "diff", "diffing", "render", "state", "props", "update", "fiber", "keys", "dom tree"
    ],
    "What is CORS (Cross-Origin Resource Sharing)? How do you resolve CORS errors in a web application?": [
        "cors", "origin", "headers", "header", "access-control-allow-origin", "options", "preflight", "server", "middleware", "proxy"
    ],
    "Explain the differences between localStorage, sessionStorage, and cookies. When would you use which?": [
        "localstorage", "sessionstorage", "cookies", "cookie", "storage", "expiry", "size", "http-only", "httpOnly", "session", "request", "browser"
    ],
    "What are the benefits of CSS Flexbox vs. CSS Grid? In what scenarios do you prefer one over the other?": [
        "flexbox", "grid", "one-dimensional", "two-dimensional", "layout", "axis", "rows", "columns", "align", "justify"
    ]
}

def generate_interview_questions(role="Java Developer", skills=""):
    # Return questions from database
    questions = ROLE_QUESTIONS.get(role, ROLE_QUESTIONS["Java Developer"])
    return {"questions": questions}

def evaluate_answer_offline(question, answer):
    ans_lower = answer.lower()
    keywords = KEYWORD_DATABASES.get(question, [])
    
    if not ans_lower.strip():
        return {
            "score": 0,
            "feedback": "No answer provided. In a real interview, remaining silent will result in a zero score. Please try to speak your thoughts or structure a basic answer."
        }
        
    matched = []
    for kw in keywords:
        if kw in ans_lower:
            matched.append(kw)
            
    match_percentage = len(matched) / len(keywords) if keywords else 0
    
    # Score calculations:
    # Length check: Answers shorter than 10 words get low score
    words = ans_lower.split()
    if len(words) < 10:
        return {
            "score": 30,
            "feedback": "Your answer is extremely brief. Try expanding your response by explaining the core concepts, providing real-world examples, or outlining implementation details."
        }
        
    if match_percentage >= 0.5:
        score = int(85 + (match_percentage * 15))
        feedback = f"Excellent response! You touched upon most key technical concepts: {', '.join(matched[:5])}. Your explanation is accurate and structurally sound."
    elif match_percentage >= 0.25:
        score = int(65 + (match_percentage * 60))
        feedback = f"Good effort. You mentioned important points like {', '.join(matched[:3])}, but the answer could be improved by discussing details such as {', '.join([k for k in keywords if k not in matched][:3])}."
    else:
        score = int(40 + (match_percentage * 80))
        feedback = f"Your answer is basic. To score better, try to include specific terminologies such as: {', '.join(keywords[:4])}. Review the fundamentals of this concept."
        
    return {
        "score": min(score, 100),
        "feedback": feedback
    }

def evaluate_interview_answer(role, question, answer):
    # Check if OpenAI API key is set to use online grading (optional feature)
    api_key = os.getenv("OPENAI_API_KEY")
    if api_key:
        try:
            # Simple OpenAI API request wrapper
            url = "https://api.openai.com/v1/chat/completions"
            headers = {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {api_key}"
            }
            prompt = f"You are a technical interviewer. Evaluate this answer for a {role} role.\nQuestion: {question}\nCandidate Answer: {answer}\nProvide your output strictly in JSON format with fields 'score' (integer between 0 and 100) and 'feedback' (concise paragraph of technical feedback and suggestions)."
            
            payload = {
                "model": "gpt-3.5-turbo",
                "messages": [{"role": "user", "content": prompt}],
                "temperature": 0.2,
                "response_format": {"type": "json_object"}
            }
            
            response = requests.post(url, headers=headers, json=payload, timeout=10)
            if response.status_code == 200:
                res_data = response.json()
                content = json.loads(res_data["choices"][0]["message"]["content"])
                return {
                    "score": content.get("score", 70),
                    "feedback": content.get("feedback", "Good explanation of the concepts.")
                }
        except Exception as e:
            print(f"Error calling OpenAI API: {e}. Falling back to offline evaluation.")
            
    # Fallback to local heuristic scoring
    return evaluate_answer_offline(question, answer)
