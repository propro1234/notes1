from github import Github
from github import Auth
import os
from flask import Flask, render_template, make_response
import requests

app = Flask(__name__)
# # Replace with your actual Personal Access Token
access_token = os.environ.get('GITHUB_PAT_CLASSIC')
# print(access_token)

# @app.route('/view_pdf/<path:filename>')
# def view_pdf(filename):
#     auth = Auth.Token(access_token)
#     g = Github(auth=auth)
#     repo = g.get_repo("propro1234/notes")
#     content = repo.get_contents(f"files/{filename}")
    
#     # Get the actual file bytes
#     raw_data = content.decoded_content 
    
#     response = make_response(raw_data)
#     # This is the "magic" header that stops the download
#     response.headers['Content-Type'] = 'application/pdf'
#     response.headers['Content-Disposition'] = 'inline' 
#     return response

@app.route('/')
def display_github_files():
    # 1. Authenticate using the token
    auth = Auth.Token(access_token)
    g = Github(auth=auth)
    files_list = []
    # 2. Fetch data (e.g., list your repositories)
    for repo in g.get_user().get_repos(visibility='private'):
        # print(f"Repository Name: {repo.name}")
        if repo.name == 'notes':
            # repo = g.get_repo(repo.name)
            contents = repo.get_contents("files")
            for content in contents:
                if content.type == "file":
                    print("name: ",content.name)
                    print("content: ",content.download_url)
                    link = str(content.download_url)

                    links = content.download_url

                    link = link.split(".")[3].split("?")[0]
                    
                    file_data = {
                        'name': content.name,
                        'ext': link,
                        'dlink' : links,
                        # 'url': f"/view_pdf/{content.name}",
                        'repo': repo.name
                    }
                    files_list.append(file_data)
                    

    # 3. Close the connection
    g.close()

                
    return render_template('files.html', contentDetails=files_list)


if __name__ == '__main__':
    app.run(debug=True)
