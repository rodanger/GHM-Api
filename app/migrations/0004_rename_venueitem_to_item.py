from django.db import migrations


class Migration(migrations.Migration):

    dependencies = [
        ("app", "0003_venueitem"),
    ]

    operations = [
        migrations.RenameModel(
            old_name="VenueItem",
            new_name="Item",
        ),
        migrations.AlterModelOptions(
            name="item",
            options={"ordering": ["name"], "verbose_name": "Item", "verbose_name_plural": "Items"},
        ),
    ]
