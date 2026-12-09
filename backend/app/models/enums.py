import enum

class UserRole(str, enum.Enum):
    PARTICIPANT = "participant"
    REVIEWER = "reviewer"
    ADMIN = "admin"

class FileFormat(str, enum.Enum):
    PNG = "png"
    JPG = "jpg"
    PDF = "pdf"

class PosterStatus(str, enum.Enum):
    PENDING = "pending" # На рассмотрении
    APPROVED = "approved" # Принято
    REJECTED = "rejected" # Отклонено

class ReviewDecision(str, enum.Enum):
    APPROVED = "approved" # Одобрено
    REJECTED = "rejected" # Отклонено