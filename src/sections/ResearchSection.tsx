import ScrollScene from '../components/ScrollScene';
const papers = [
  {
    field: 'Cloud computing',
    title: 'Energy-Efficient Virtual Machine Consolidation in Cloud Data Centers Using LSTM-Based Workload Prediction',
    question: 'Can a forecast of CPU demand help decide when to move virtual machines and consolidate servers?',
    method: 'I studied LSTM workload prediction using PlanetLab traces and CloudSim simulations. I compared predictive and threshold-based allocation using energy consumption, resource utilization, VM migrations, and SLA violations.',
  },
  {
    field: 'Language models',
    title: 'Reducing AI Hallucinations Using Retrieval-Augmented Generation and Claim-Level Fact Verification',
    question: 'How can a system check whether evidence supports each claim in a generated answer?',
    method: 'I proposed a framework that retrieves evidence, extracts claims, verifies them, and validates citations. I designed an evaluation using TruthfulQA, HaluEval, and RAGTruth, measuring precision, recall, F1-score, and factual consistency.',
  },
];

export default function ResearchSection() {
  return (
    <ScrollScene id="research">
      <section className="research-section">
        <div className="portfolio-frame">
          <h2>Research <em>papers.</em></h2>
          <div className="research-grid">
            {papers.map((paper) => (
              <article className="research-card" key={paper.title}>
                <p className="portfolio-kicker">{paper.field}</p>
                <h3>{paper.title}</h3>
                <p>{paper.question}</p>
                <details>
                  <summary>Method and evaluation</summary>
                  <p>{paper.method}</p>
                </details>
              </article>
            ))}
          </div>
        </div>
      </section>
    </ScrollScene>
  );
}
