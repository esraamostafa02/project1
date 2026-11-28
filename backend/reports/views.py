from rest_framework.decorators import api_view
from rest_framework.response import Response

from .serializers import LibraryReportSerializer
from .services import generate_library_report


@api_view(['GET'])
def library_report(request):

    report_data = generate_library_report()

    serializer = LibraryReportSerializer(report_data)

    return Response(serializer.data)