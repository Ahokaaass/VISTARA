
from getpass import getpass
from core.security import hash_password, verify_password

# Enter a temporary test password securely
password = getpass("Enter a test password: ")

# Generate password hash
hashed = hash_password(password)

print("Password hash generated successfully.")

# Verify correct password
print("Correct password:", verify_password(password, hashed))

# Verify incorrect password
print("Wrong password:", verify_password("WrongPassword", hashed))
