echo "Getting D1 ID for $d1_name"
echo "Cloudflare Account ID: $cloudflare_account_id"
echo "Cloudflare Token: $cloudflare_token"

curl --location "https://api.cloudflare.com/client/v4/accounts/$cloudflare_account_id/d1/database" --header "Authorization: Bearer $cloudflare_token" | jq -c ".result[] | select(.name | contains(\"$d1_name\")) | .uuid" | tr -d '"' > $d1_name

echo "D1 ID for $d1_name is $(cat $d1_name)"