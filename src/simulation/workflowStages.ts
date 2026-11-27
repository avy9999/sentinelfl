export type ClientId = 'hospital' | 'bank' | 'factory'
export type FacilityId = ClientId | 'cloud'

export const workflowStages = [
  { name: 'Dataset preparation', short: '01', detail: 'CICIDS2017 records are cleaned, normalized, then partitioned across three clients.', method: 'CICIDS2017 · preprocessing', output: 'Three private client partitions' },
  { name: 'Local training', short: '02', detail: 'Each organization trains the same PyTorch network using only its local partition.', method: 'Identical PyTorch model · local data', output: 'One independently trained model per client' },
  { name: 'Model update extraction', short: '03', detail: 'Clients extract parameter updates from their locally trained models; raw records stay local.', method: 'Model parameter deltas', output: 'Three plaintext updates, still inside each client' },
  { name: 'CKKS encryption', short: '04', detail: 'TenSEAL encodes and encrypts each update before it leaves its organization.', method: 'TenSEAL · CKKS approximate arithmetic', output: 'Ciphertext updates' },
  { name: 'Encrypted aggregation', short: '05', detail: 'The server computes a sample-weighted average over ciphertext updates without decrypting any client update.', method: 'Homomorphic weighted sum · ciphertexts only', output: 'Encrypted aggregate update' },
  { name: 'Global model distribution', short: '06', detail: 'An authorized key holder decrypts only the aggregate; the resulting global model is sent to all clients.', method: 'Authorized aggregate decryption · model broadcast', output: 'Updated global model at all clients' },
  { name: 'Intrusion detection', short: '07', detail: 'Each client applies the global model to its own network traffic and labels records benign or malicious.', method: 'Local inference · benign / malicious', output: 'Predictions remain at the client' },
  { name: 'Performance monitoring', short: '08', detail: 'Track model and system metrics. No experimental results are shown.', method: 'Evaluation + system telemetry', output: 'Accuracy · precision · recall · F1 · time · bytes' },
] as const
