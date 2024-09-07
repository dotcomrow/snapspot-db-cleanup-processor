

D1_ID = `curl --location 'https://api.cloudflare.com/client/v4/accounts/'$cloudflare_account_id'/d1/database' \
--header 'Authorization: Bearer '$cloudflare_token` | jq -c '.result.[] | select(.name | contains("'$d1_name'")) | .uuid'

echo $D1_ID > d1_id
