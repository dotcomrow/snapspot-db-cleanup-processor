echo $cloudflare_account_id
echo $cloudflare_token
echo $d1_name
echo "Getting D1 ID"

curl --location 'https://api.cloudflare.com/client/v4/accounts/'$cloudflare_account_id'/d1/database' \
    --header 'Authorization: Bearer '$cloudflare_token | jq -c '.result.[] | select(.name | contains("'$d1_name'")) | .uuid' | tr -d '"' > $d1_name

cat $d1_name