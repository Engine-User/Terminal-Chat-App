# GCP Terraform snippet — extend your existing Cloud Run setup with this secret.

resource "google_secret_manager_secret" "groq_key" {
  secret_id = "groq-api-key"
  replication {
    auto {}
  }
}

# In your backend Cloud Run service containers block, add:
#
# env {
#   name = "GROQ_API_KEY"
#   value_source {
#     secret_key_ref {
#       secret  = google_secret_manager_secret.groq_key.secret_id
#       version = "latest"
#     }
#   }
# }
#
# Add the secret value:
#   echo -n "gsk_your_key_here" | gcloud secrets versions add groq-api-key --data-file=-
