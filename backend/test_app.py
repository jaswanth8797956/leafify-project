import traceback

try:
    from database import get_session, engine
    from auth import signup, SignUpRequest
    from sqlmodel import Session
    
    with Session(engine) as session:
        req = SignUpRequest(email="testfinal@test.com", password="pass", name="test")
        resp = signup(req, session)
        
    with open("test_app_log.txt", "w") as f:
        f.write("Success! " + str(resp))
except Exception as e:
    with open("test_app_log.txt", "w") as f:
        f.write("Error: " + str(e) + "\n" + traceback.format_exc())
