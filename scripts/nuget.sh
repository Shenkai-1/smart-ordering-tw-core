
# pack
dotnet pack ../ --version-suffix  "preview.$(date +"%Y%m%d%H+%M")" --configuration Release --output ./nupkg

# push
dotnet nuget push ./nupkg/*.nupkg --source github-tns-sg --api-key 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  --skip-duplicate